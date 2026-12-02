// Explicit host dispatch only: reload owned membership, inspect recorded prerequisites, atomically claim and run the pinned member gate.
// Join the approved host attempt to exact Git and tracker publication before releasing its admission claim.
// Gate steps (implementing, verifying, pushing), including delivery-time rebuilds, are recorded as observational stages under the member's claim and appended,
// redacted, to `.factory/logs/run-<n>-<execution>.log`, selected by `factory logs <n> [--batch <id>]`. Safe pre-proposal stop counters persist without a gate row.
import { terminalHandoff } from './batch-history.mts';
import { prepareRerunRun, recordRerunAdmission } from './batch-rerun.mts';
import { batchDeliveryObserver, deliverReviewedBatchMember } from './batch-delivery.mts';
import { claimBatchEntry } from './batch-entry.mts';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { appendFileSync, closeSync, constants, fstatSync, lstatSync, mkdirSync, openSync, realpathSync } from 'node:fs';
import { readBoundedText } from '../../orchestrator/ownership.mts';
import { approvedFootprint } from './batch-footprint.mts';
import { releaseManagedEntry, readAdmission, withAdmission, writeDurable } from '../../board/admission.mts';
import { claimRun, keyFor, readRuns, trackStage, writeRecord, type Stage } from '../../board/board.mts';
import { projectLayoutPaths } from '../../orchestrator/project-layout.mts';
import { redactTail } from '../../orchestrator/batch-sandbox.mts';
import { checkImageCapabilities } from '../../orchestrator/capabilities.mts';
import { commandContextSource } from '../../orchestrator/ticket-context-source.mts';
import { freezeTicketInput } from '../../orchestrator/ticket-input.mts';
import { nativeGithub } from '../../orchestrator/selection-tracker.github.mts';
import { nativeGitlab } from '../../orchestrator/selection-tracker.gitlab.mts';
import { declaredBlockers, memberDelivery, policyFootprint, prerequisiteHold, recordedGraph, type DeliveryObserver } from '../../orchestrator/batch-selection.mts';
import { dependencyState } from '../../orchestrator/dependencies.mts';
import { overlap } from '../../orchestrator/graph.mts';
import { projectLaunchReadiness, readinessReason, ticketBranch, ticketWorkspaceProblem } from '../../orchestrator/launch-readiness.mts';
import { excludedAssignees, assigneeReasons } from '../../orchestrator/selection.mts';
import { resolveTicketModel } from '../../orchestrator/models.mts';
import { readOwnedBatch } from './batch.mts';
import { resolveMembers } from './batch-tracker.mts';
import { runStateDir } from './runs.mts';
import { projectWorkflow } from './workflow.mts';
import type { Paths } from './paths.mts';
import { REASONS, type Reason } from '../../board/execution-events.mts';
import { stopDiagnostics, type StopDiagnostics } from '../../board/execution-events.mts';
import type { BatchEvidence, runStandardBatchMember } from '../../orchestrator/batch-review.mts';

type GateResult = Pick<BatchEvidence,'status'|'reason'> & {binding:Pick<BatchEvidence['binding'],'attempt'> & Partial<BatchEvidence['binding']>};
type MemberGate = (...args:Parameters<typeof runStandardBatchMember>)=>Promise<GateResult>;
type GateHost = { deliver?:typeof deliverReviewedBatchMember; image:typeof checkImageCapabilities; load:(root:string)=>Promise<MemberGate> };
const standardGate:GateHost={deliver:deliverReviewedBatchMember,image:checkImageCapabilities,load:async root=>(await import(pathToFileURL(join(root,'batch-review.mts')).href)).runStandardBatchMember};
export async function dispatchBatch(paths:Paths, project:string, id:string, observe:DeliveryObserver=batchDeliveryObserver(paths,project), gate:GateHost=standardGate, onClaim?:()=>void, log:(s:string)=>void=console.log, rerunAuthorized?:string) {
  const historical=terminalHandoff(paths,project,id);
  if(historical) {log(JSON.stringify(historical));return 0;}
  const owned=()=>readOwnedBatch(paths,project,id), batch=owned(), dir=runStateDir(paths), store=join(paths.state,'batches',id);
  if(dir!==paths.state) throw Error('Batch dispatch requires the registered host run-state directory');
  const workflow=projectWorkflow(paths,batch.root), config=workflow.config, tracker=config.TRACKER, host=tracker.host??tracker.gitlabHost!;
  if(workflow.mode!=='factory') throw Error('Batch dispatch requires standard workflow');
  // Use the same policy digest as the analysis producer (runtime, settings, templates and additive instructions).
  let policy:import('../../orchestrator/context.mts').ExecutionContext;
  const adapter=tracker.kind==='github'?nativeGithub(config):nativeGitlab(config);
  const identity={kind:tracker.kind,host,project:tracker.project}, source=commandContextSource(identity,tracker.projectId,process.env,batch.repositoryId);
  const rows=()=>readRuns(dir,false).filter(r=>r.project===tracker.project);
  const row=(iid:number)=>rows().find(r=>r.iid===String(iid));
  const transition=(iid:number)=>batch.rerun && rerunAuthorized===id && readAdmission(dir).claims[keyFor(String(iid),tracker.project)]?.kind==='rerun';
  if(batch.rerun && readAdmission(dir).claims[keyFor(String(batch.members[0]),tracker.project)]?.kind==='rerun' && rerunAuthorized!==id)throw Error(`Pending preserving rerun; use factory batch resume ${project} ${id}`);
  const prerequisites=new Map<number,number[]>();
  const report=(iid:number,status:string,reason:string,reasonCode?:Reason,diagnostics?:StopDiagnostics)=>{
    const prior=row(iid);
    diagnostics=stopDiagnostics(diagnostics)??(prior?.batchMember?.id===id?stopDiagnostics(prior.stopDiagnostics):undefined);
    if(status==='held') {
      if(prior?.batchMember?.id===id && prior.stage==='stopped') {
        status='stopped';reason=prior.note??'Existing stopped batch run';
      }
    }
    if(status==='stopped') {
      if(!reasonCode) {
        try {
          const previous=JSON.parse(readBoundedText(join(store,`selection-${iid}.json`),4<<20,'batch selection'));
          if(previous.batch===id && previous.iid===iid && previous.status==='stopped' && REASONS.includes(previous.reasonCode)) reasonCode=previous.reasonCode;
        } catch {}
      }
      reasonCode??='unspecified';
    }
    writeDurable(join(store,`selection-${iid}.json`),JSON.stringify({batch:id,iid,status,reason,...(reasonCode?{reasonCode}:{}),...(diagnostics?{stopDiagnostics:diagnostics}:{}),prerequisites:prerequisites.get(iid)??[],nextAction:status==='held'?'Inspect the blocker or admission fence, then repeat this batch pass':status==='waiting'?'Reconcile delivery; approval alone cannot unblock dependants':status==='stopped'?'Inspect the stopped attempt without deleting its evidence':null,at:new Date().toISOString()})+'\n');
    log(`#${iid} ${status}: ${reason}`);
  };
  const delivery:DeliveryObserver=(b,iid)=>{
    const result=observe(b,iid), run=row(iid);
    if(result.state!=='landed' && run?.batchMember?.id===b.id && run.stage==='stopped') return {state:'stopped',reason:`stopped: ${run.note}`};
    return result;
  };
  function collect(iid:number) {
    const b=owned();
    if(!b.members.includes(iid)) throw Error('Ticket is not a saved member');
    const existing=row(iid);
    if(!transition(iid) && (existing || lstatSync(join(dir,keyFor(String(iid),tracker.project)+'.json'),{throwIfNoEntry:false}))) throw Error('Existing or unreadable ticket record; reconcile before dispatch');
    resolveMembers(config,[iid],b.repositoryId);
    const t=adapter.ticket(iid,true);
    if(t.iid!==iid || !['open','opened'].includes(t.state??'') || t.labels?.some(l=>[...config.LABELS.exclude,config.LABELS.needsHuman].includes(l))) throw Error('Member closed, excluded or unknown; inspect tracker');
    if(assigneeReasons(t,excludedAssignees(config.selection,adapter.currentUsername)).length) throw Error('Member assigned to an excluded assignee');
    const ticket=freezeTicketInput(source,iid), units=[ticket.context.child,...(ticket.context.parent?[ticket.context.parent]:[])];
    if(resolveTicketModel(ticket.context.child.description,config.AGENT.family).status!=='resolved') throw Error('Resolve ticket model tier before dispatch');
    const graph=graphFor(iid,ticket.hash,b.expectedHead);
    const blockers=[...graph.blockers,...units.flatMap(u=>[...adapter.blockers(u.iid,b.members),...declaredBlockers(u.description),...u.notes.flatMap(n=>declaredBlockers(n.body))])];
    const hold=prerequisiteHold(b,blockers,delivery,n=>dependencyState(n,{ticket:k=>{const t=adapter.ticket(k,true);return t.iid===k?t:undefined},run:row,mergedInto:adapter.mergedInto,base:b.baseRef.slice(11)}));
    if(hold) {prerequisites.set(iid,blockers.filter(n=>b.members.includes(n)));throw Error(hold);}
    const workspace=ticketWorkspaceProblem(batch.root,ticketBranch(iid,ticket.context.child.title));
    if(workspace) throw Error(workspace);
    return {b,ticket,graph};
  }
  function graphFor(iid:number,hash:string,head:string) {
    let manifest:unknown;
    const folder=join(dir,'graph'), file=join(folder,keyFor(String(iid),tracker.project)+'.json');
    try {
      const directory=lstatSync(folder,{throwIfNoEntry:false});
      if(directory && (!directory.isDirectory() || realpathSync(folder)!==folder)) throw Error('Unsafe graph store');
      if(directory && lstatSync(file,{throwIfNoEntry:false})) manifest=JSON.parse(readBoundedText(file,4<<20,'ticket graph'));
    } catch { throw Error('Recorded ticket graph unreadable; inspect and refresh the manifest before dispatch'); }
    return recordedGraph(manifest,tracker.project,iid,hash,head,policy.policyIdentity);
  }
  const entry=claimBatchEntry(dir,store,batch,{root:batch.root,tracker:identity},report);
  const jobs:Promise<void>[]=[];
  const settlementErrors:unknown[]=[];
  try {
    const {loadExecutionContext}:typeof import('../../orchestrator/context.mts')=await import(pathToFileURL(join(workflow.root,'context.mts')).href);
    policy=await loadExecutionContext({cwd:batch.root,env:{...workflow.env,SANDCASTLE_STATE_DIR:dir}});
    const readiness=readinessReason(await projectLaunchReadiness({projectRoot:batch.root,runtimeRoot:workflow.root,runtimeIdentity:workflow.id,runtimeDependencies:workflow.manifest.dependencies,config,stateRoot:dir}));
    if(readiness) {for(const iid of batch.members) report(iid,'held',readiness);throw Error(readiness);}
    let image:string|undefined;
    for(const iid of batch.members) {
      try {
        const current=owned(), prior=row(iid);
        const observation=delivery(current,iid), fact=memberDelivery(current,iid,()=>observation);
        if(fact.state==='satisfied') {report(iid,'delivered','Observed delivery on the owned batch');continue;}
        if(observation.state==='unknown' && gate===standardGate) {report(iid,'held',observation.reason);continue;}
        if(!prior && (observation.state==='waiting' || observation.state==='stopped' || observation.state==='landed')) {report(iid,'held',fact.reason??'Observed prior work; reconcile before dispatch');continue;}
        if(prior?.batchMember?.id===id && !transition(iid)) {report(iid,prior.stage,`${prior.note ?? 'Existing batch run'}; ${fact.reason ?? 'inspect the existing run'}`);continue;}
        const first=collect(iid);
        if(!config.config.batchTests) throw Error('Configure batch tests before dispatch');
        if(!image) {
          const result=await gate.image({stateDir:dir,image:config.config.image,uid:process.getuid?.()??1000,gid:process.getgid?.()??1000});
          if(!result.ok) throw Error(result.reason);
          image=result.imageId;
        }
        const runGate=await gate.load(workflow.root);
        const {b,ticket,graph}=collect(iid), {footprint}=graph;
        const now=projectWorkflow(paths,b.root);
        if(first.ticket.hash!==ticket.hash || first.b.expectedHead!==b.expectedHead || now.id!==workflow.id || JSON.stringify(now.config)!==JSON.stringify(config)) throw Error('Ownership, runtime or requirements changed; repeat dispatch');
        // Approval cards may outlive delivery, including a different batch's delivery. Only its own
        // checked destination and trusted landing observation can release that execution's footprint.
        const settled=new Set<string>();
        for(const r of rows()) {
          const member=r.batchMember;
          if(r.stage!=='waiting' || member?.gate!=='approved' || !r.executionId || !overlap(footprint,policyFootprint(member,policy.policyIdentity)).length) continue;
          try {
            const owner=member.id===id?b:readOwnedBatch(paths,project,member.id);
            if(member.repositoryId===owner.repositoryId && memberDelivery(owner,Number(r.iid),delivery).state==='satisfied') settled.add(r.executionId);
          } catch { /* Unavailable or foreign evidence leaves this reservation intact. */ }
        }
        if(owned().expectedHead!==b.expectedHead) throw Error('Owned batch moved during admission; repeat dispatch');
        policy.assertCurrent();
        const claim=claimRun({dir,project:tracker.project,projectRoot:b.root,iid:String(iid),pid:process.pid,cap:config.dispatch.maxConcurrent,
          patch:{batchMember:{id,repositoryId:b.repositoryId,footprint,policyIdentity:policy.policyIdentity,logVersion:1},starting:false,title:ticket.context.child.title,ticketHash:ticket.hash,stage:'implementing',parentIid:ticket.context.parent?.iid.toString()},
          ...(transition(iid)?{rerun:{batch:id,prepare:(run,current)=>prepareRerunRun(paths,project,b,run,current),admitted:(run,claim)=>recordRerunAdmission(paths,project,b,run,claim.at)}}:{}),
          also:(current,busyKeys)=>{
            if(current && !transition(iid)) throw Error('Ticket already has a run; reconcile before dispatch');
            if(JSON.stringify(graphFor(iid,ticket.hash,b.expectedHead))!==JSON.stringify(graph)) throw Error('Recorded graph changed before claim; repeat dispatch');
            for(const r of rows()) {
              if(transition(iid) && r.iid===String(iid))continue;
              const pending=r.stage==='waiting' && r.batchMember?.gate==='approved' && (!r.executionId || !settled.has(r.executionId));
              if(!pending && !busyKeys.has(r.key) && (!r.branch || r.mergedAt)) continue;
              const conflicts=overlap(footprint,policyFootprint(r.batchMember,policy.policyIdentity),pending?[]:config.GRAPH.conflictIgnore);
              if(conflicts.length) throw Error(`Footprint conflict with #${r.iid}: ${conflicts.join(', ')}; retry after its work settles`);
            }
          }});
        if(!claim.ok) throw Error(claim.reason);
        onClaim?.();
        const token=claim.run.claim!, key=keyFor(String(iid),tracker.project), credential=()=>process.env[config.AGENT.family==='openai'?'OPENAI_API_KEY':'CLAUDE_CODE_OAUTH_TOKEN']??'';
        // Observational only: a log or stage write failure never changes the gate or delivery outcome.
        const runLog=(stage:string,note:string)=>{try{withAdmission(dir,tx=>{
          const current=row(iid);
          if(tx.state.claims[key]?.token!==token || current?.claim!==token || current.batchMember?.id!==id)return;
          const logs=projectLayoutPaths(b.root).logs;mkdirSync(logs,{recursive:true});
          const file=join(logs,`run-${iid}-${token}.log`), stat=lstatSync(file,{throwIfNoEntry:false});
          if(realpathSync(logs)!==logs || stat && (!stat.isFile() || stat.nlink!==1 || stat.uid!==process.getuid?.()))return;
          const fd=openSync(file,constants.O_APPEND|constants.O_CREAT|constants.O_WRONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK,0o600);
          try {
            const opened=fstatSync(fd);
            if(!opened.isFile() || opened.nlink!==1 || opened.uid!==process.getuid?.() || stat && (stat.ino!==opened.ino || stat.dev!==opened.dev))return;
            appendFileSync(fd,`${new Date().toISOString()} batch ${id} execution ${token} #${iid} ${stage}: ${redactTail(note,[credential()],600)}\n`);
          } finally {closeSync(fd);}
        })}catch{}};
        const stageMember=(stage:Stage,note:string)=>{runLog(stage,note);try{withAdmission(dir,tx=>{
          const r=row(iid);
          if(tx.state.claims[key]?.token!==token || r?.claim!==token || r.stage===stage) return;
          const at=new Date().toISOString(), {key:_k,evidenceUrl:_u,activity:_a,activityAt:_t,...cur}=r;
          writeRecord(dir,key,trackStage(cur,{...cur,stage,stageSince:at,updatedAt:at},at));
        })}catch{}};
        const rebuildGate:MemberGate=async(input,...rest)=>{
          const rebuilt=await runGate({...input,onStage:stageMember},...rest);
          if(rebuilt.status==='approved') stageMember('pushing',`delivering rebuilt candidate ${rebuilt.binding.candidate?.slice(0,12)} to ${b.destinationRef}`);
          return rebuilt;
        };
        runLog('implementing',`claimed for batch ${id} at ${b.expectedHead.slice(0,12)}`);
        jobs.push((async()=>{
          let completed=false, evidence:GateResult|undefined, reason='Gate unavailable; reconcile the claimed attempt', code:Reason|undefined, diagnostics:StopDiagnostics|undefined;
          try {
            evidence=await runGate({repo:b.root,state:store,batch:id,destination:b.destinationRef,expectedHead:b.expectedHead,run:token,ticket,observeHead:async()=>({kind:'owned',head:owned().expectedHead}),onStage:stageMember},config,image!,credential);
            reason=evidence.status==='approved'?'Gate approved; awaiting observed delivery':evidence.reason;
            const verdicts=(evidence as Partial<BatchEvidence>).reviews?.map(r=>`${r.role} review ${r.verdict}`).join(', ');
            runLog('gate',`${evidence.status}: ${evidence.reason}${verdicts?` (${verdicts})`:''}`);
            if(evidence.status==='approved' && gate.deliver) {
              if(!evidence.binding.candidate) throw Error('Approved gate missing candidate; inspect attempt');
              policy.assertCurrent();
              stageMember('pushing',`delivering candidate ${evidence.binding.candidate.slice(0,12)} to ${b.destinationRef}`);
              const result=await gate.deliver(paths,{project,batch:id,ticket:iid,run:token},{attempt:evidence.binding.attempt,candidate:evidence.binding.candidate},credential,rebuildGate as typeof runStandardBatchMember);
              evidence='gate' in result?{status:result.gate,binding:result.binding,reason:result.reason}:result;
              completed='git' in result && result.git==='landed' && result.tracker==='complete';
              reason=result.reason;
            }
          } catch(e) {reason=(e as Error).message;const c=(e as {reasonCode?:unknown}).reasonCode;code=REASONS.includes(c as Reason)?c as Reason:undefined;diagnostics=stopDiagnostics((e as {diagnostics?:unknown}).diagnostics);}
          const binding=evidence?.binding;
          const actual=evidence?.status!=='approved'?undefined:binding?.run===token && binding.ticket===iid && binding.batch===b.id && binding.destination===b.destinationRef && binding.project===`${identity.kind}://${identity.host}/${identity.project}` && binding.requirementsDigest===ticket.hash
            ? approvedFootprint(b.root,binding.expectedHead,binding.candidate) : ['*'];
          runLog(completed?'done':evidence?.status==='approved'?'waiting':'stopped',`${reason}${code?` [${code}]`:''}`);
          if(diagnostics)runLog('stop-diagnostics',JSON.stringify(diagnostics));
          withAdmission(dir,tx=>{
            const r=row(iid);
            if(tx.state.claims[key]?.token!==token || r?.claim!==token || r.batchMember?.id!==id) throw Error('Batch claim changed; reconcile without replay');
            const stage=completed?'done':evidence?.status==='approved'?'waiting':'stopped';
            if(stage==='stopped') code??='unspecified';
            const at=new Date().toISOString(), {key:_k,evidenceUrl:_u,activity:_a,activityAt:_t,...cur}=r;
            writeRecord(dir,key,trackStage(cur,{...cur,stage,stageSince:at,claim:undefined,note:reason,...(diagnostics?{stopDiagnostics:diagnostics}:{}),updatedAt:at,batchMember:{...r.batchMember,...(actual?{footprint:actual}:{}),attempt:binding?.attempt,gate:evidence?.status}},at),undefined,code);
            delete tx.state.claims[key];tx.commit();report(iid,stage,reason,code,diagnostics);
          });
        })().catch(error=>{settlementErrors.push(error)}));
      } catch(e) {report(iid,'held',(e as Error).message);}
    }
  } finally {
    try { await Promise.all(jobs); } finally { releaseManagedEntry(dir,entry); }
  }
  if(settlementErrors.length) throw settlementErrors[0];
  return 0;
}
