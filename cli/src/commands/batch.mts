// Submit explicit membership or resume its foreground journey; stdout is the operator status, stderr is progress.
// `batch check` is a read-only preflight: PASS/FAIL/WARN/SKIP lines (or --json) and exit 1 when any check fails.
import { submitBatch } from '../batch.mts';
import { continueBatch } from '../batch-journey.mts';
import { batchCheck, checkLines, type CheckDeps } from '../batch-check.mts';
import type { Paths } from '../paths.mts';
const USAGE = 'Usage: factory batch submit <project> <ticket-id>... | factory batch resume <project> <batch-id> | factory batch check <project> [<ticket>] [--json]';
export async function batch(p:Paths, [action, project, ...args]:string[], o:{json?:boolean}={}, deps?:CheckDeps) {
  if (action === 'check') {
    if (!project || args.length > 1) throw Error(USAGE);
    const result = await batchCheck(p, project, args[0], deps);
    console.log(o.json ? JSON.stringify(result, null, 2) : checkLines(result).join('\n'));
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (o.json) throw Error('--json is only supported by factory batch check');
  if (!project || !(action === 'submit' || action === 'resume' && args.length === 1)) throw Error(USAGE);
  const id=action==='submit'?submitBatch(p,project,args,id=>console.error(`Reserved batch ${id}`)).id:args[0];
  const status=await continueBatch(p,project,id);
  console.log(JSON.stringify(status,null,2));
  if(status.error)process.exitCode=1;
}
