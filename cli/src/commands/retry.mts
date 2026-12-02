// Legacy non-batch retry: shared-admission/raw-CAS removal of a stopped run for the next dispatcher pass.
// Batch-owned rows and preserving-transition fences always refuse with explicit batch guidance. Unknown/live/recovery
// ownership refuses too. Branches, logs, evidence and ownership receipts remain; leftover ticket branches are reported.
// Explicit retries record unknown-actor request/result pairs; branch and evidence cleanup is unchanged.
import { startAction } from '../../../board/execution-events.mts';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { claimLive, keyFor, withAdmission } from '../../../board/admission.mts';
import type { Paths } from '../paths.mts';
import { findRun, resolveProject, runStateDir, ticketId } from '../runs.mts';
export type RetryOptions = { project?: string; cwd?: string };

/** Local and origin branches named `<iid>-*`, as the dispatcher looks for them. */
function ticketBranches(root: string, iid: string): string[] {
  let refs = '';
  try { refs = execFileSync('git', ['for-each-ref', '--format=%(refname:short)', 'refs/heads', 'refs/remotes/origin'], { cwd: root, encoding: 'utf8' }); } catch { return []; }
  return refs.split('\n').filter(b => b.replace(/^origin\//, '').startsWith(`${iid}-`));
}

export async function retry(p: Paths, ticket: string | undefined, o: RetryOptions = {}): Promise<void> {
  const iid = ticketId(ticket);
  const ctx = resolveProject(p, { project: o.project, cwd: o.cwd });
  const done = startAction(runStateDir(p), { project: ctx.tracker, ticket: iid }, 'retry');
  try {
  const { file, run } = findRun(p, ctx, iid);
  if (!run) { done('no-op'); throw new Error(`No run record for #${iid} in ${ctx.name} (${file}); the next pass can already pick it up.`); }
  if(run.batchMember)throw Error(`Batch-owned runs cannot be deleted by retry; inspect the stopped execution, then use factory batch submit ${ctx.name} ${iid} --rerun-from ${run.batchMember.id} --execution ${run.executionId??'<exact-execution-id>'} if eligible`);
  const raw=readFileSync(file,'utf8');
  if (run.stage !== 'stopped') {
    const why = run.stage === 'done' ? 'finished' : run.stage === 'queued' || run.stage === 'waiting' ? `${run.stage}; the dispatcher re-checks it every pass` : `still running (stage ${run.stage}, pid ${run.pid})`;
    done('refused');
    throw new Error(`#${iid} in ${ctx.name} is ${why}. Only a stopped run can be retried.`);
  }
  try {withAdmission(runStateDir(p),tx=>{
    if(readFileSync(file,'utf8')!==raw || JSON.parse(raw).batchMember)throw Error('Run changed; refusing stale retry removal');
    const claim=tx.state.claims[keyFor(iid,ctx.tracker)];
    if(claim && claimLive(claim))throw Error(claim.kind==='recovery'
      ? `#${iid} in ${ctx.name} is held by recovery attempt ${claim.attempt} until its container is confirmed gone; not cleared.`
      : claim.kind==='rerun'?`#${iid} is held by preserving rerun ${claim.rerun?.batch}; resume it explicitly`
      : `#${iid} in ${ctx.name} is claimed by process ${claim.owner.pid}, which may still be running; not cleared.`);
    rmSync(file,{force:true});
  })}catch(e){done('refused','ownership-unknown');throw Error(`#${iid} in ${ctx.name}: claim is unknown or protected: ${(e as Error).message}`);}
  done('changed');
  console.log(`Cleared #${iid} in ${ctx.name}${run.note ? ` (was stopped: ${run.note})` : ''}. The next pass picks it up.`);
  const branches = ticketBranches(ctx.root, iid);
  if (branches.length) {
    console.log(`But the dispatcher skips a ticket that has a branch, and #${iid} has: ${branches.join(', ')}. `
      + `Delete it once you no longer need its work (git branch -D <branch>; git push origin --delete <branch>).`);
  }
  } catch (error) { done('failed'); throw error; }
}
