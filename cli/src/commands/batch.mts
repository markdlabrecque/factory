// Submit explicit membership or resume its foreground journey; stdout is the operator status, stderr is progress.
// `batch check` is a read-only preflight: PASS/FAIL/WARN lines (or --json) and exit 1 when any check fails.
import { submitBatch } from '../batch.mts';
import { requestRerun } from '../batch-rerun.mts';
import { continueBatch } from '../batch-journey.mts';
import { batchCheck, checkLines, type CheckDeps } from '../batch-check.mts';
import type { Paths } from '../paths.mts';
const USAGE = 'Usage: factory batch submit <project> <ticket-id>... | factory batch resume <project> <batch-id> | factory batch check <project> [<ticket>] [--json]';
export async function batch(p:Paths, [action, project, ...args]:string[], o:{json?:boolean;'rerun-from'?:string;execution?:string}={}, deps?:CheckDeps) {
  const rerun=o['rerun-from']!==undefined || o.execution!==undefined;
  if(rerun && (action!=='submit' || args.length!==1 || !o['rerun-from'] || !o.execution))throw Error('Preserving rerun requires batch submit <project> <ticket> --rerun-from <batch-id> --execution <execution-id>');
  if (action === 'check') {
    if (!project || args.length > 1) throw Error(USAGE);
    const result = await batchCheck(p, project, args[0], deps);
    console.log(o.json ? JSON.stringify(result, null, 2) : checkLines(result).join('\n'));
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (o.json) throw Error('--json is only supported by factory batch check');
  if (!project || !(action === 'submit' || action === 'resume' && args.length === 1)) throw Error(USAGE);
  const reserved=(id:string)=>console.error(`Reserved batch ${id}; use factory batch resume ${project} ${id} after interruption`);
  const id=action==='submit'?(rerun?requestRerun(p,project,args[0],o['rerun-from']!,o.execution!,reserved):submitBatch(p,project,args,reserved)).id:args[0];
  const status=await continueBatch(p,project,id);
  console.log(JSON.stringify(status,null,2));
  if(status.error)process.exitCode=1;
}
