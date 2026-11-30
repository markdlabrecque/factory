// Pure D1 full-snapshot validation and host-derived delta planning; no Git metadata, host writes or archive unpacking.
import { createHash } from 'node:crypto';
import { AGENT_CEILINGS, canonicalDigest, workspaceInodes, type AgentBudget } from './docker-contract.mts';

export type BaseFile = Readonly<{ path: string; mode: number; size: number; sha256: string }>;
/** A trusted bounded archive decoder supplies canonical entries/chunks, never project callbacks/exporter code. */
export type SnapshotEntry = Readonly<{ path: string; type: string; mode: number; chunks: Iterable<Uint8Array> }>;
export type CandidateChange = Readonly<{ path: string; mode: number; contentBase64: string }>;
function need(ok: unknown, message: string): asserts ok { if (!ok) throw new Error(message); }
export function candidatePath(value: unknown): string {
  need(typeof value === 'string' && value.length > 0 && Buffer.byteLength(value) <= 512 && Buffer.from(value).toString('utf8') === value,
    'Unsupported candidate path encoding/length');
  need(!/[\x00-\x1f\x7f\\]/.test(value) && !value.startsWith('/') && !/^[A-Za-z]:/.test(value) &&
    value.split('/').every(part => part && part !== '.' && part !== '..' && part.toLowerCase() !== '.git'),
    'Unsafe candidate path; Git metadata, traversal and platform escapes are forbidden');
  return value;
}
function regularMode(mode: number) { need(mode === 0o644 || mode === 0o755, 'Unsupported regular-file mode'); }
function topology(entries: Map<string, string>, maxEntries: number) {
  const required = new Set(entries.keys());
  for (const path of entries.keys()) {
    const components = path.split('/'); components.pop();
    while (components.length) {
      const parent = components.join('/');
      need(entries.get(parent) !== 'file', 'Candidate file/directory collision');
      required.add(parent); components.pop();
    }
  }
  need(required.size <= maxEntries, 'Candidate files and implicit directories exceed workspace inode budget');
}
/** Full snapshot, including unchanged regular files; omissions become deletions. All validation precedes any host materialization.
 * Only changed content is retained (as immutable base64 data); unchanged large files remain bound to pinned host objects.
 * Directories carry no Git tree content but are checked for type/mode/topology. Unsupported entries reject the WHOLE export.
 */
export function validateDockerCandidate(base: readonly BaseFile[], snapshot: Iterable<SnapshotEntry>, budget: AgentBudget) {
  need(Number.isSafeInteger(budget.workspace_mib) && budget.workspace_mib > 0 && budget.workspace_mib <= AGENT_CEILINGS.workspace_mib &&
    Number.isSafeInteger(budget.export_mib) && budget.export_mib > 0 && budget.export_mib <= AGENT_CEILINGS.export_mib &&
    Number.isSafeInteger(budget.changed_paths) && budget.changed_paths > 0 && budget.changed_paths <= AGENT_CEILINGS.changed_paths,
    'Invalid candidate budgets');
  const workspaceBytes = budget.workspace_mib * 1024 ** 2, exportLimit = budget.export_mib * 1024 ** 2;
  const maxEntries = workspaceInodes(budget.workspace_mib) - 1;
  const originals = new Map<string, BaseFile>(); let baseBytes = 0;
  for (const entry of base) {
    const path = candidatePath(entry.path); regularMode(entry.mode);
    need(!originals.has(path) && Number.isSafeInteger(entry.size) && entry.size >= 0 && /^[a-f0-9]{64}$/.test(entry.sha256), 'Invalid/duplicate pinned base file');
    need(originals.size < maxEntries && (baseBytes += entry.size) <= workspaceBytes, 'Pinned base exceeds workspace capacity');
    originals.set(path, Object.freeze({ path, mode: entry.mode, size: entry.size, sha256: entry.sha256 }));
  }
  topology(new Map([...originals.keys()].map(p => [p, 'file'])), maxEntries);
  const entries = new Map<string, string>(), files = new Map<string, BaseFile>();
  const changes: CandidateChange[] = []; let totalBytes = 0, exportBytes = 0;
  for (const entry of snapshot) {
    const path = candidatePath(entry.path);
    need(entries.size < maxEntries && !entries.has(path), 'Snapshot entry count exceeded or duplicate path');
    need(entry.type === 'file' || entry.type === 'directory', 'Unsupported candidate entry: symlink, hardlink, submodule or special file');
    entries.set(path, entry.type);
    if (entry.type === 'file') regularMode(entry.mode);
    else need(entry.mode === 0o700 || entry.mode === 0o755, 'Unsupported directory mode');
    const hash = createHash('sha256'); let size = 0, buffered = 0;
    const retained: Buffer[] = [];
    for (const chunk of entry.chunks) {
      need(chunk instanceof Uint8Array, 'Candidate body must contain byte chunks');
      need(entry.type === 'file' || chunk.byteLength === 0, 'Directory has file content');
      size += chunk.byteLength; totalBytes += chunk.byteLength;
      need(Number.isSafeInteger(size) && totalBytes <= workspaceBytes, 'Snapshot exceeds bounded workspace bytes');
      hash.update(chunk);
      if (size <= exportLimit - exportBytes) { const copy = Buffer.from(chunk); retained.push(copy); buffered += copy.length; }
    }
    if (entry.type === 'directory') continue;
    const file = Object.freeze({ path, mode: entry.mode, size, sha256: hash.digest('hex') });
    files.set(path, file);
    const original = originals.get(path);
    if (original && original.mode === file.mode && original.size === file.size && original.sha256 === file.sha256) continue;
    // An oversized changed file is rejected, never represented by a truncated buffer or silently omitted.
    need(size === buffered && (exportBytes += size) <= exportLimit, 'Candidate export byte limit exceeded');
    need(changes.length < budget.changed_paths, 'Candidate changed-path limit exceeded');
    changes.push(Object.freeze({ path, mode: file.mode, contentBase64: Buffer.concat(retained).toString('base64') }));
  }
  topology(entries, maxEntries);
  const deletions = [...originals.keys()].filter(path => !files.has(path)).sort();
  need(changes.length + deletions.length <= budget.changed_paths, 'Candidate changed-path limit exceeded');
  const manifest = [...files.values()].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  const baseManifest = [...originals.values()].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  return Object.freeze({ schema: 'factory-docker-candidate-v1', baseDigest: canonicalDigest(baseManifest),
    candidateDigest: canonicalDigest(manifest), files: Object.freeze(manifest),
    changes: Object.freeze(changes.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0)),
    deletions: Object.freeze(deletions), changedPaths: changes.length + deletions.length, exportBytes, snapshotBytes: totalBytes });
}
