// Cheap D1 candidate units: validated full snapshots, host-derived changes and atomic refusal without filesystem/Git fixtures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { AGENT_DEFAULTS } from './docker-contract.mts';
import { candidatePath, validateDockerCandidate, type BaseFile, type SnapshotEntry } from './docker-candidate.mts';
const body = (content: string | Buffer) => typeof content === 'string' ? Buffer.from(content) : content;
function original(path: string, content: string | Buffer, mode = 0o644): BaseFile {
  const bytes = body(content); return { path, mode, size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
}
function file(path: string, content: string | Buffer, mode = 0o644): SnapshotEntry {
  return { path, mode, type: 'file', chunks: [body(content)] };
}
const validate = (base: BaseFile[], snapshot: SnapshotEntry[], budget = AGENT_DEFAULTS) => validateDockerCandidate(base, snapshot, budget);
test('full validated files derive additions, edits, deletions and executable changes; legitimate dotfiles/config survive', () => {
  const base = [original('keep', 'K'), original('edit', 'old'), original('deleted', 'gone'), original('run.sh', '#!/bin/sh\n')];
  const snapshot = [file('keep', 'K'), file('edit', 'new\n'), file('generated', 'g\n'), file('run.sh', '#!/bin/sh\n', 0o755), file('.factory/factory.toml', 'version=3\n')];
  const candidate = validate(base, snapshot);
  assert.equal(candidate.changedPaths, 5); assert.equal(candidate.exportBytes, 26);
  assert.deepEqual(candidate.deletions, ['deleted']);
  assert.deepEqual(candidate.changes.map(e => e.path), ['.factory/factory.toml', 'edit', 'generated', 'run.sh']);
  assert.equal(candidate.changes.find(e => e.path === 'run.sh')?.mode, 0o755);
  assert.equal(Buffer.from(candidate.changes.find(e => e.path === 'edit')!.contentBase64, 'base64').toString(), 'new\n');
  assert.equal(candidate.candidateDigest, validate(base, [...snapshot].reverse()).candidateDigest);
  assert.equal(candidate.baseDigest, validate([...base].reverse(), snapshot).baseDigest);
  assert.equal(candidate.files.some(e => e.path === 'deleted'), false);
  const dot = validate([], [file('.env.example', 'PUBLIC_EXAMPLE=1\n'), file('session/legitimate-source', 'source')]);
  assert.equal(dot.changedPaths, 2); // Internal session/credential/artifact roots live OUTSIDE the checkout, not blanket exclusions.
});
test('traversal, Git metadata, platform escapes and malformed encoding never enter a candidate', () => {
  for (const path of ['', '/abs', '../outside', 'dir/../outside', 'a//b', './a', 'a/', 'a\\b', 'C:/host', '.git/config', 'a/.GIT/index', 'a\0b', 'a\nb', '\ud800', 'x'.repeat(513)]) {
    assert.throws(() => candidatePath(path));
    assert.throws(() => validate([], [file(path, 'unsafe')]));
  }
  assert.equal(candidatePath('docs/a b.md'), 'docs/a b.md');
});
test('unsupported links/submodules/special entries and unsafe modes reject the whole snapshot', () => {
  for (const type of ['symlink', 'hardlink', 'submodule', 'fifo', 'socket', 'device', 'unknown'])
    assert.throws(() => validate([], [file('valid', 'keep'), { path: 'unsupported', mode: 0o644, type, chunks: [] }]), /Unsupported candidate entry/);
  for (const mode of [0o777, 0o600, 0o4644, 0o100644, 0o120000, 0o160000]) assert.throws(() => validate([], [file('source', 'x', mode)]), /mode/);
  assert.throws(() => validate([], [{ path: 'dir', mode: 0o755, type: 'directory', chunks: [Buffer.from('bad')] }]), /Directory/);
  assert.throws(() => validate([], [{ path: 'dir', mode: 0o777, type: 'directory', chunks: [] }]), /mode/);
  assert.throws(() => validate([original('base-link', 'x', 0o120000)], []), /mode/);
});
test('duplicates and explicit/implicit directory collisions are refused in either input order', () => {
  assert.throws(() => validate([], [file('same', 'x'), file('same', 'y')]), /duplicate/);
  for (const snapshot of [[file('a', 'x'), file('a/b', 'y')], [file('a/b', 'y'), file('a', 'x')]]) assert.throws(() => validate([], snapshot), /collision/);
  assert.throws(() => validate([original('a', 'x'), original('a/b', 'y')], []), /collision/);
  assert.throws(() => validate([original('a', 'x'), original('a', 'x')], []), /duplicate/);
  const directory: SnapshotEntry = { path: 'dir', type: 'directory', mode: 0o755, chunks: [] };
  assert.equal(validate([], [directory, file('dir/source', 'ok')]).changedPaths, 1);
});
test('changed byte/path overflow refuses rather than truncate, including deletions and chmod-only changes', () => {
  const limits = { ...AGENT_DEFAULTS, export_mib: 1, changed_paths: 1, workspace_mib: 4 };
  assert.throws(() => validate([], [file('too-large', Buffer.alloc(1024 ** 2 + 1))], limits), /export byte/);
  assert.throws(() => validate([], [file('a', ''), file('b', '')], limits), /changed-path/);
  assert.throws(() => validate([original('deleted-a', ''), original('deleted-b', '')], [], limits), /changed-path/);
  assert.throws(() => validate([original('mode', 'x'), original('deleted', '')], [file('mode', 'x', 0o755)], limits), /changed-path/);
  assert.equal(validate([], [file('exact', Buffer.alloc(1024 ** 2))], limits).exportBytes, 1024 ** 2);
});
test('unchanged large files bind to host objects, without consuming/truncating the changed-content allowance', () => {
  const bytes = Buffer.alloc(1024 ** 2 + 1, 0x42), base = [original('large-unchanged', bytes)];
  const limits = { ...AGENT_DEFAULTS, export_mib: 1, workspace_mib: 4 };
  const candidate = validate(base, [file('large-unchanged', bytes), file('small-edit', 'x')], limits);
  assert.equal(candidate.exportBytes, 1); assert.equal(candidate.files[0].size, 1024 ** 2 + 1);
  assert.deepEqual(candidate.changes.map(c => c.path), ['small-edit']);
  bytes[bytes.length - 1] = 0;
  assert.throws(() => validate(base, [file('large-unchanged', bytes)], limits), /export byte/);
});
test('workspace byte/inode bounds include unchanged data and implicit parent directories', () => {
  const limits = { ...AGENT_DEFAULTS, workspace_mib: 1 };
  assert.throws(() => validate([], [file('oversized-snapshot', Buffer.alloc(1024 ** 2 + 1))], limits), /workspace bytes/);
  assert.throws(() => validate([original('oversized-base', Buffer.alloc(1024 ** 2 + 1))], [], limits), /base exceeds/);
  assert.throws(() => validate([], Array.from({ length: 32 }, (_, i) => file(String(i), '')), limits), /entry count/);
  assert.throws(() => validate([], [file(Array.from({ length: 32 }, (_, i) => String(i)).join('/'), '')], limits), /inode budget/);
});
test('retained changes and base manifests do not alias mutable input buffers or objects', () => {
  const bytes = Buffer.from('original'), source = original('base', 'old');
  const result = validate([source], [file('base', bytes)]), identity = result.candidateDigest;
  bytes.fill(0); (source as any).size = 999;
  assert.equal(Buffer.from(result.changes[0].contentBase64, 'base64').toString(), 'original');
  assert.equal(result.candidateDigest, identity);
  assert.throws(() => { (result.changes[0] as any).mode = 0o777; }, TypeError);
});
