#!/usr/bin/env node
// Batch submit/resume select explicit tickets and reconcile their owned integration ref without dispatching work; batch check is a read-only preflight.
// Telemetry exports local observations as JSON/JSONL without recording controls or reconciling state.
// workflow status compares source/app/project content and local image identity without changing state.
// config explain reads data-only configuration and runtime identity without starting work.
// selection explain reads authoritative TOML and tracker membership without starting work.
// Factory CLI: install (from the checkout it is run from, install.mts), diagnose, control the board, reverse the manifest, register projects, init them, run a
// dispatcher pass or one ticket for one project (the registered checkout you are in, or --project <name>), clear a
// failed run so the next pass retries it, show the board service, scheduler health and timings and every run's stage, show a run's or repair's log, show, reset or review a project's self-recovery (`recovery status|reset|review`), classify a project's
// data-only .factory assets (`update --dry-run` or `--apply`; both report without modifying project files), and
// switch the scheduler (and each project's opt-in) on or off, and list or retire install-dispatch.sh's legacy timers (`legacy status|retire`), and
// remove a project's merged, clean Factory branches and their Factory-owned worktrees (`clean`; remote branches untouched), and
// save a manual comment on a ticket in the ticket journal, then post it to the tracker (`ticket comment`, #99), and
// deliver the journal's unposted comments and corrections, searching for an uncertain one's marker first (`ticket sync`, #100). `tick` and `supervise` are internal: `tick` is what the Linux
// scheduler service runs, `supervise` what the macOS scheduler agent runs (it runs the ticks itself).
// `supervisor` passively inspects state or records fences/resolutions; explicit diagnose alone invokes bounded advisory work, never action/scheduling.
// Each command parses only its own flags, so one command's flags never leak into another.
// Ticket commands also correct verdicts and archive/restore history without changing run records or tracker state.
import { parseArgs } from 'node:util';
import { paths } from '../src/paths.mts';
import { backend } from '../src/platform/index.mts';
import { install } from '../src/commands/install.mts';
import { uninstall } from '../src/commands/uninstall.mts';
import { doctor } from '../src/commands/doctor.mts';
import { batch } from '../src/commands/batch.mts';
import { board } from '../src/commands/board.mts';
import { project } from '../src/commands/project.mts';
import { init } from '../src/commands/init.mts';
import { dispatch } from '../src/commands/dispatch.mts';
import { logs } from '../src/commands/logs.mts';
import { run } from '../src/commands/run.mts';
import { retry } from '../src/commands/retry.mts';
import { status } from '../src/commands/status.mts';
import { recovery } from '../src/commands/recovery.mts';
import { supervisorResolve, supervisorCommand, supervisorDiagnose, parseSupervisorDiagnosis, withSupervisorCancellation } from '../src/commands/supervisor.mts';
import { update } from '../src/commands/update.mts';
import { workflow } from '../src/commands/workflow.mts';
import { schedule } from '../src/commands/schedule.mts';
import { legacy } from '../src/commands/legacy.mts';
import { clean } from '../src/commands/clean.mts';
import { selectionExplain } from '../src/commands/selection.mts';
import { configExplain } from '../src/commands/config.mts';
import { telemetry } from '../src/commands/telemetry.mts';
import { ticketCommand } from '../src/commands/ticket.mts';
import { tick, tickExitCode } from '../src/commands/tick.mts';
import { superviseProcess } from '../src/commands/supervise.mts';
import { scheduleBackend } from '../src/platform/scheduler.mts';
const USAGE = `factory install [--link]
factory doctor [--project <name|path>] [--probe-filesystem] [--json]
factory board start|stop|status
factory batch submit <project> <ticket-id>... [--rerun-from <batch-id> --execution <execution-id>]
factory batch resume <project> <batch-id>
factory batch check <project> [<ticket>] [--json]
factory uninstall [--dry-run] [--purge | --keep-state]
factory project add|ls|rm [path] [--json (ls)]
factory init [path] --profile personal|client --repo <namespace/project> --image <image> [--host <gitlab host> --project-id <n>]
factory dispatch [--dry-run] [--max N] [--whole-issues] [--project <name>]
factory dispatch --project <name> --batch <id>
factory tick --project <name> --batch <id>
factory run <ticket> [--project <name>]
factory retry <ticket> [--project <name>]
factory status [--json] [--project <name>]
factory logs [ticket] [-f] [--recovery | --batch <id>] [--project <name>]
factory update --dry-run|--apply [--project <name|path>] [--json]
factory workflow status --source <Factory-checkout> [--project <name|path>] [--docker-socket <local-path>] [--json]
factory recovery status|reset|review [--project <name|path>] [--json (status)] [--confirm (review)]
factory supervisor diagnose <ticket> --project <name|path> [--auth api-key|pi-login] [--json]
factory supervisor status|explain [--json] [--offset <n>] [--project <name|path>]
factory supervisor mode observe|act [--pilot --confirm] [--project <name|path>]
factory supervisor stop [--project <name|path>]
factory supervisor resolve --incident <id> --request <id> --proposal <hash> --reason <text> --abandon|--revised <new-hash> --confirm [--project <name|path>]
factory schedule on|off|status [--project <name|path>] [--json (status)]
factory legacy status [--json] | factory legacy retire
factory clean [--dry-run] [--project <name|path>] [--json]
factory config explain [--project <name|path>] [--json]
factory selection explain <ticket> [--project <name|path>] [--json]
factory ticket comment <ticket> <text> [--project <name|path>]
factory ticket sync [ticket] [--project <name|path>]
factory ticket verdict <ticket> --verdict pass|fail --message <explanation> [--project <name|path>]
factory ticket archive|restore|show <ticket> [--project <name|path>] [--json (show)]
factory ticket archived [--project <name|path>] [--json]
factory telemetry export [--project <name|path>] [--ticket <iid>] [--since <ISO-8601>] [--format json|jsonl]`;
const SCHEMAS: Record<string, Record<string, { type: 'boolean' | 'string'; short?: string }>> = {
  install: { link: { type: 'boolean' } }, doctor: { project: { type: 'string' }, 'probe-filesystem': { type: 'boolean' }, json: { type: 'boolean' } }, board: {},
  uninstall: { 'dry-run': { type: 'boolean' }, purge: { type: 'boolean' }, 'keep-state': { type: 'boolean' } },
  project: { json: { type: 'boolean' } },
  init: { profile: { type: 'string' }, repo: { type: 'string' }, image: { type: 'string' }, host: { type: 'string' }, 'project-id': { type: 'string' } },
  dispatch: { batch: { type: 'string' }, 'dry-run': { type: 'boolean' }, max: { type: 'string' }, 'whole-issues': { type: 'boolean' }, project: { type: 'string' } },
  run: { project: { type: 'string' } },
  retry: { project: { type: 'string' } },
  status: { json: { type: 'boolean' }, project: { type: 'string' } },
  logs: { follow: { type: 'boolean', short: 'f' }, recovery: { type: 'boolean' }, project: { type: 'string' }, batch:{type:'string'} },
  update: { 'dry-run': { type: 'boolean' }, apply: { type: 'boolean' }, json: { type: 'boolean' }, project: { type: 'string' } },
  workflow: { source: { type: 'string' }, project: { type: 'string' }, 'docker-socket': { type: 'string' }, json: { type: 'boolean' } },
  recovery: { json: { type: 'boolean' }, confirm: { type: 'boolean' }, project: { type: 'string' } },
  supervisor: { auth: { type: 'string' }, offset: { type: 'string' }, json: { type: 'boolean' }, pilot: { type: 'boolean' }, project: { type: 'string' }, incident: { type: 'string' }, request: { type: 'string' }, proposal: { type: 'string' }, reason: { type: 'string' }, revised: { type: 'string' }, abandon: { type: 'boolean' }, confirm: { type: 'boolean' } },
  schedule: { json: { type: 'boolean' }, project: { type: 'string' } },
  legacy: { json: { type: 'boolean' } },
  clean: { 'dry-run': { type: 'boolean' }, json: { type: 'boolean' }, project: { type: 'string' } },
  ticket: { project: { type: 'string' }, verdict: { type: 'string' }, message: { type: 'string' }, json: { type: 'boolean' } },
  selection: { project: { type: 'string' }, json: { type: 'boolean' } },
  config: { project: { type: 'string' }, json: { type: 'boolean' } },
  telemetry: { project: { type: 'string' }, ticket: { type: 'string' }, since: { type: 'string' }, format: { type: 'string' } },
  batch: { json: { type: 'boolean' }, 'rerun-from': {type:'string'}, execution:{type:'string'} }, tick: { project:{type:'string'}, batch:{type:'string'} }, supervise: {},
};
try {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || command === '-h' || command === '--help' || rest.includes('--help') || rest.includes('-h')) console.log(USAGE);
  else {
    if (!SCHEMAS[command]) throw new Error(`Unknown command: ${command}`);
    const { values, positionals } = parseArgs({ args: rest, allowPositionals: true, options: command==='tick' && !rest.some(arg=>arg==='--batch' || arg.startsWith('--batch=')) ? {} : SCHEMAS[command] });
    const v = values as Record<string, any>;
    const [first, second, ...extra] = positionals;
    const p = paths();
    if ((command==='dispatch' || command==='tick') && (v.batch!==undefined || command==='tick' && v.project!==undefined)) {
      if (!v.project || !v.batch || positionals.length || Object.keys(v).some(k=>!['project','batch'].includes(k))) throw Error('Explicit batch pass requires only --project <name> --batch <id>');
      const {continueBatch}=await import('../src/batch-journey.mts');
      const result=await continueBatch(p,v.project,v.batch,true);
      console.log(JSON.stringify(result));
      if(result.error)process.exitCode=1;
    } else if (command === 'batch') await batch(p, positionals, v);
    else if (command === 'init') {
      if (second || extra.length) throw new Error('Unexpected arguments');
      await init(p, first, v);
    } else if (command === 'logs') {
      if (second || extra.length) throw new Error('Unexpected arguments');
      await logs(p, first, { project: v.project, follow: v.follow, recovery: v.recovery, batch:v.batch });
    } else if (command === 'run') {
      if (second || extra.length) throw new Error('Unexpected arguments');
      process.exitCode = await run(p, first, { project: v.project });
    } else if (command === 'retry') {
      if (second || extra.length) throw new Error('Unexpected arguments');
      await retry(p, first, { project: v.project });
    } else if (command === 'status') {
      if (first) throw new Error('Unexpected arguments');
      await status(p, { status: () => backend(p).status() }, { project: v.project, json: v.json, schedule: scheduleBackend(p) });
    } else if (command === 'update') {
      if (first) throw new Error('Unexpected arguments (name a project with --project)');
      process.exitCode = update(p, { dryRun: v['dry-run'], apply: v.apply, json: v.json, project: v.project });
    } else if (command === 'workflow') {
      if (second || extra.length) throw new Error('Unexpected arguments (name a project with --project)');
      process.exitCode = await workflow(p, first, { source: v.source, project: v.project, dockerSocket: v['docker-socket'], json: v.json });
    } else if (command === 'recovery') {
      if (second || extra.length) throw new Error('Unexpected arguments (name a project with --project)');
      if (v.json && first !== 'status') throw new Error('--json applies to recovery status');
      if (v.confirm && first !== 'review') throw new Error('--confirm applies to recovery review');
      process.exitCode = await recovery(p, first, { project: v.project, json: v.json, confirm: v.confirm });
    } else if (command === 'supervisor') {
      if (v.auth !== undefined && first !== 'diagnose') throw Error('--auth applies only to supervisor diagnose');
      if (first === 'diagnose') {
        // Validate before any backend/host access. Signals request owned cancellation; await durable settlement.
        parseSupervisorDiagnosis(positionals.slice(1),v);
        process.exitCode=await withSupervisorCancellation(signal=>supervisorDiagnose(p,positionals.slice(1),v,{backend:scheduleBackend(p),signal,apiKey:process.env.OPENAI_API_KEY}));
      } else if (first === 'resolve') {
        if (v.json || v.pilot || v.offset !== undefined) throw Error('resolve does not accept --json, --offset or --pilot');
        process.exitCode = supervisorResolve(p, first, positionals.slice(1), v);
      } else {
        if (['incident','request','proposal','reason','revised','abandon'].some(k => v[k] !== undefined)) throw Error('Exact resolution flags require supervisor resolve');
        process.exitCode = await supervisorCommand(p, first, positionals.slice(1), v);
      }
    } else if (command === 'project') {
      if (extra.length) throw new Error('Unexpected arguments');
      if (v.json && first !== 'ls') throw new Error('--json applies to project ls');
      await project(p, first, second, { json: v.json });
    } else if (command === 'schedule') {
      if (second || extra.length) throw new Error('Unexpected arguments (name a project with --project)');
      if (v.json && first !== 'status') throw new Error('--json applies to schedule status');
      process.exitCode = await schedule(p, scheduleBackend(p), first, { json: v.json, project: v.project });
    } else if (command === 'legacy') {
      if (second || extra.length) throw new Error('Unexpected arguments');
      process.exitCode = legacy(p, first, { json: v.json });
    } else if (command === 'clean') {
      if (first) throw new Error('Unexpected arguments (name a project with --project)');
      process.exitCode = clean(p, { dryRun: v['dry-run'], json: v.json, project: v.project });
    } else if (command === 'config') {
      if (second || extra.length) throw new Error('Unexpected arguments');
      process.exitCode = configExplain(p, first, { project: v.project, json: v.json });
    } else if (command === 'selection') {
      if (extra.length) throw new Error('Unexpected arguments');
      process.exitCode = await selectionExplain(p, first, second, { project: v.project, json: v.json });
    } else if (command === 'telemetry') {
      if (second || extra.length) throw new Error('Unexpected arguments');
      process.exitCode = telemetry(p, first, { project: v.project, ticket: v.ticket, since: v.since, format: v.format });
    } else if (command === 'ticket') {
      process.exitCode = ticketCommand(p, first, second, extra, { project: v.project, verdict: v.verdict, message: v.message, json: v.json });
    } else if (command === 'tick') {
      // Internal: what factory-tick.service runs. SIGTERM (systemctl stop) and SIGINT cancel the tick and its dispatcher pass.
      if (first) throw new Error('Unexpected arguments');
      const abort = new AbortController();
      for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => abort.abort());
      process.exitCode = tickExitCode(await tick(p, { backend: scheduleBackend(p), signal: abort.signal }));
    } else if (command === 'supervise') {
      // Internal: what the com.factory.tick launch agent runs (macOS). SIGTERM (launchctl bootout) cancels and exits 0.
      if (first) throw new Error('Unexpected arguments');
      process.exitCode = await superviseProcess(p, scheduleBackend(p));
    } else if (command === 'dispatch') {
      if (first) throw new Error('Unexpected arguments');
      process.exitCode = await dispatch(p, { project: v.project, dryRun: v['dry-run'], max: v.max, wholeIssues: v['whole-issues'] });
    } else {
      if (second || extra.length || (first && command !== 'board')) throw new Error('Unexpected arguments');
      if (v.purge && v['keep-state']) throw new Error('Choose --purge or --keep-state');
      if (command === 'install') await install(p, backend(p), { link: v.link });
      else if (command === 'doctor') process.exitCode = await doctor(p, scheduleBackend(p), { project: v.project, probeFilesystem: v['probe-filesystem'], json: v.json });
      else if (command === 'uninstall') await uninstall(p, backend(p), { dryRun: v['dry-run'], purge: v.purge });
      else if (command === 'board') await board(backend(p), first);
    }
  }
} catch (error) {
  console.error(`factory: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
