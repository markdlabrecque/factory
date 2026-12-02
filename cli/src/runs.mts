// Shared registered-project selection is also used by workflow status, without requiring valid project configuration.
// Read validated TOML tracker identity for run commands without executing any project modules.
// Shared project and run lookup for the slice 3 commands (dispatch, run, retry, status, logs). Picks the
// registered project a command is for (`--project <name|path>`, else the registered checkout the caller is
// standing in), reads its tracker name from v2 `.factory/factory.toml` (the name its run records carry), and
// finds its run records in the shared run-state folder and its run and repair (recover-<n>.log, #62) log files. Read-only: it never writes a
// record, the registry or a project file. A run whose process is gone without finishing is reported as
// stopped (as the board does) but its record is left for the board and dispatcher to update. A launch the
// dispatcher reserved whose process died before the run started is skipped, as the board drops it. projectRuns and
// findRun take an optional state folder, for the tick's cleanup (#97), which reads Factory's own whatever its environment says.
import { tomlIdentity } from '../../orchestrator/project-config.mts';
import { requireProjectLayout } from '../../orchestrator/project-layout.mts';
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { keyFor, PARKED, TERMINAL } from '../../board/board.mts';
import type { RunState } from '../../board/board.mts';
import type { Paths } from './paths.mts';
import { scaffoldName } from './paths.mts';
import { canonicalRoot, readRegistry } from './projects.mts';
import { historicalRun, privateFile } from './batch-history.mts';
import type { Project } from './projects.mts';
export type ProjectContext = Project & { scaffold: string; tracker: string };
export type Run = RunState & { key: string };

/** The project a command is for: `--project` (a registered name, or a path inside a registered checkout), else `cwd`'s checkout. */
export function resolveRegisteredProject(p: Paths, options: { project?: string; cwd?: string } = {}): Project {
  const registered = readRegistry(p).projects;
  const known = registered.length ? ` Registered: ${registered.map(x => x.name).join(', ')}.` : ' No projects are registered; run: factory project add';
  const checkout = (root: string | undefined): Project | undefined => {
    if (!root) return;
    const exact = registered.find(x => x.root === root);
    if (exact) return exact;
    // Linked worktrees share Git identity, but use their own versioned settings/workflow.
    const common = (r: string) => {
      try { return execFileSync('git', ['-C', r, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore','pipe','ignore'] }).trim(); }
      catch { return undefined; }
    };
    const dir = common(root);
    const matches = dir ? registered.filter(x => common(x.root) === dir) : [];
    if (matches.length > 1) throw new Error('Several registered checkouts share this worktree; pass a registered --project name');
    return matches[0] ? { ...matches[0], root } : undefined;
  };
  let found: Project | undefined;
  if (options.project) {
    const named = registered.filter(x => x.name === options.project);
    if (named.length > 1) throw new Error(`Several registered projects are named ${options.project}: ${named.map(x => x.root).join(', ')}. Pass --project <path> instead.`);
    found = named[0];
    if (!found && existsSync(options.project)) {
      let root: string | undefined;
      try { root = canonicalRoot(options.project); } catch { /* not a checkout: reported below */ }
      found = checkout(root);
    }
    if (!found) throw new Error(`No registered project ${options.project}.${known}`);
  } else {
    const cwd = options.cwd ?? process.cwd();
    let root: string | undefined;
    try { root = canonicalRoot(cwd); } catch { /* not a checkout: reported below */ }
    found = checkout(root);
    if (!found) throw new Error(`${root ?? cwd} is not a registered project. Run this inside one, or pass --project <name>.${known}`);
  }
  return found;
}

/** Run commands additionally require an existing checkout and readable tracker configuration. */
export function resolveProject(p: Paths, options: { project?: string; cwd?: string } = {}): ProjectContext {
  const found = resolveRegisteredProject(p, options);
  if (!existsSync(found.root)) throw new Error(`Checkout missing for project ${found.name}: ${found.root}`);
  const scaffold = requireProjectLayout(found.root).assets;
  const toml = tomlIdentity(scaffold);
  return { ...found, scaffold, tracker: toml.project };
}

/** The shared run-state folder: SANDCASTLE_STATE_DIR when set (as factory-dispatch.sh honours it), else Factory's state folder. */
export function runStateDir(p: Paths): string {
  const env = process.env.SANDCASTLE_STATE_DIR;
  if (!env) return p.state;
  return env.startsWith('~/') ? resolve(homedir(), env.slice(2)) : resolve(env);
}

/** A ticket argument: `13` or `#13`. */
export function ticketId(arg: string | undefined): string {
  const m = arg?.match(/^#?(\d+)$/);
  if (!m) throw new Error(`Expected a ticket number, got ${arg === undefined ? 'nothing' : JSON.stringify(arg)}`);
  return String(Number(m[1]));
}

const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === 'EPERM'; } };
function load(dir: string, file: string): Run | undefined {
  try {
    const s: RunState = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    if (typeof s?.iid !== 'string' || typeof s.stage !== 'string') return undefined;
    if (!TERMINAL.includes(s.stage) && !PARKED.includes(s.stage) && !alive(s.pid)) {
      if (s.starting) return undefined;
      s.note = `process ${s.pid} exited without finishing (last stage: ${s.stage})`;
      s.stage = 'stopped';
    }
    return { ...s, key: file.replace(/\.json$/, '') };
  } catch { return undefined; }
}

/** Every run record of the project, oldest first. Unreadable records are skipped. `dir` defaults to runStateDir(p). */
export function projectRuns(p: Paths, ctx: ProjectContext, dir = runStateDir(p)): Run[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => f.endsWith('.json')).map(f => load(dir, f))
    .filter((r): r is Run => !!r && r.project === ctx.tracker)
    .sort((a, b) => (a.startedAt ?? '').localeCompare(b.startedAt ?? ''));
}

/** The record file and (if any) record of one ticket's run in the project. `dir` defaults to runStateDir(p). */
export function findRun(p: Paths, ctx: ProjectContext, ticket: string, dir = runStateDir(p)): { file: string; run?: Run } {
  const key = keyFor(ticketId(ticket), ctx.tracker);
  const file = join(dir, `${key}.json`);
  return { file, run: existsSync(file) ? load(dir, `${key}.json`) : undefined };
}

/** A ticket's run log, as dispatch.mts writes it (`.factory/logs/run-<n>.log`). It may not exist yet. */
export const runLog = (ctx: ProjectContext, ticket: string) => join(ctx.scaffold, 'logs', `run-${ticketId(ticket)}.log`);
/** Batch logs select one validated execution. Legacy attribution is explicit, never a fallback for a missing scoped log. */
export function executionLog(p:Paths,ctx:ProjectContext,ticket:string,batch?:string):{file:string;legacy:boolean} {
  const iid=ticketId(ticket), current=join(runStateDir(p),keyFor(iid,ctx.tracker)+'.json');
  const run=batch?historicalRun(p,ctx.root,batch,Number(iid)):lstatSync(current,{throwIfNoEntry:false})?JSON.parse(privateFile(current,1<<20,false)):undefined;
  if(run!==undefined && (!run || typeof run!=='object' || Array.isArray(run) || run.iid!==iid || run.project!==ctx.tracker))throw Error('Current execution identity mismatch');
  if(run?.batchMember?.logVersion!==undefined && run.batchMember.logVersion!==1)throw Error('Unknown execution log format');
  if(run?.batchMember?.logVersion===1) {
    if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(run.executionId??''))throw Error('Invalid log execution identity');
    return {file:join(ctx.scaffold,'logs',`run-${iid}-${run.executionId}.log`),legacy:false};
  }
  return {file:runLog(ctx,iid),legacy:true};
}
/** A ticket's repair log, as the recovery launcher writes it (`.factory/logs/recover-<n>.log`, recovery-run.mts). */
export const recoveryLog = (ctx: ProjectContext, ticket: string) => join(ctx.scaffold, 'logs', `recover-${ticketId(ticket)}.log`);
