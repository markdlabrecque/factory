// Host-only explicit preserving rerun: exact predecessor CAS, immutable bytes and a durable shared admission fence.
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { lstatSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { admissionFile, admissionConflict, migrateAdmission, claimLive, durableDirectory, keyFor, newToken, ownerOf, ownerState, processStart, readBaselineReservations, supervisorExclusion, withAdmission, writeDurable, type RerunBinding } from '../../board/admission.mts';
import { readRuns, type RunState } from '../../board/board.mts';
import { stopDiagnostics, observeEvent, eventIdFor } from '../../board/execution-events.mts';
import { batchMemberHasGateState } from '../../orchestrator/batch-review.mts';
import { projectLayoutPaths } from '../../orchestrator/project-layout.mts';
import { batchCommandStore, batchMemberLocation, prepareBatch, readOwnedBatch, type BatchIdentity } from './batch.mts';
import { privateFile, terminalHandoff } from './batch-history.mts';
import type { Paths } from './paths.mts';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const rawDigest=(raw:string)=>createHash('sha256').update(raw).digest('hex');
const allowed=new Set(['iid','project','title','ticketUrl','stage','stageSince','startedAt','executionId','stopDiagnostics','batchMember','updatedAt','pid','note','stageHistory','historyComplete','ticketHash','parentIid','starting']);
/** Deliberately narrow: an unknown field may represent custody or authority and therefore holds, never drops it. */
export function preProposalRun(run:any, iid:number, batch:BatchIdentity, execution:string, project:string):asserts run is RunState {
  const diagnostics=stopDiagnostics(run?.stopDiagnostics);
  if(!run || Object.keys(run).some(k=>!allowed.has(k)) || run.iid!==String(iid) || run.project!==project || run.executionId!==execution || !uuid.test(execution)
    || run.stage!=='stopped' || run.starting!==undefined && run.starting!==false || !Number.isSafeInteger(run.pid) || run.pid<=0 || ![run.startedAt,run.stageSince,run.updatedAt].every(v=>typeof v==='string' && Number.isFinite(Date.parse(v)))
    || ['title','ticketUrl','note','ticketHash','parentIid'].some(k=>run[k]!==undefined && typeof run[k]!=='string')
    || run.historyComplete!==undefined && run.historyComplete!==true || run.stopDiagnostics!==undefined && (!diagnostics || Object.keys(run.stopDiagnostics).length!==Object.keys(diagnostics).length || Object.entries(run.stopDiagnostics).some(([k,v])=>(diagnostics as any)[k]!==v))
    || !run.batchMember || run.batchMember.id!==batch.id || run.batchMember.repositoryId!==batch.repositoryId
    || Object.keys(run.batchMember).some(k=>!['id','repositoryId','footprint','policyIdentity','logVersion'].includes(k))
    || run.batchMember.logVersion!==undefined && run.batchMember.logVersion!==1
    || !Array.isArray(run.batchMember.footprint) || !run.batchMember.footprint.length || !run.batchMember.footprint.every((v:unknown)=>typeof v==='string' && v.trim())
    || run.batchMember.policyIdentity!==undefined && !/^[a-f0-9]{64}$/.test(run.batchMember.policyIdentity)
    || run.stageHistory!==undefined && (!Array.isArray(run.stageHistory) || run.stageHistory.some((v:any)=>!v || !['setup','implementing','stopped'].includes(v.stage) || !Number.isFinite(Date.parse(v.at)) || Object.keys(v).some(k=>!['stage','at','note','reasons'].includes(k)))))throw Error('Rerun requires an exact identity-bearing stopped pre-proposal standard batch run without attempts, custody or effects');
}
function predecessor(p:Paths, project:string, old:string, iid:number, execution:string, raw?:string) {
  const info=batchMemberLocation(p,project,old,iid), b=info.identity, tracker=info.config.TRACKER;
  const h=terminalHandoff(p,project,old), outcome=h?.outcomes.find((o:any)=>o.iid===iid);
  if(!outcome || outcome.status!=='stopped' || outcome.gate!=='not-observed' || outcome.git!=='not-started' || outcome.tracker!=='not-started' || outcome.candidate!==null)throw Error('Predecessor needs a validated terminal no-effects handoff');
  const file=join(p.state,keyFor(String(iid),tracker.project)+'.json');
  const bytes=raw??privateFile(file), run=JSON.parse(bytes);
  preProposalRun(run,iid,b,execution,tracker.project);
  const scope=`${tracker.kind}://${tracker.host??tracker.gitlabHost}/${tracker.project}`;
  // These historical formats have no never-created receipt. An absent DB cannot prove that consumed authority was never removed.
  if(!lstatSync(join(info.dir,'batch-review.sqlite'),{throwIfNoEntry:false}))throw Error('Gate journal absent; pre-proposal eligibility cannot be established');
  if(batchMemberHasGateState(info.dir,scope,old,iid,b.members))throw Error('Predecessor has an attempt or ready delta; preserving rerun cannot reset gate allowance');
  if(lstatSync(join(info.dir,`member-${iid}`,'delivery.json'),{throwIfNoEntry:false}))throw Error('Predecessor has delivery state');
  return {...info,raw:bytes,run,tracker,file};
}
function immutable(file:string,raw:string,dry=false) {
  if(lstatSync(file,{throwIfNoEntry:false})) {
    if(privateFile(file)!==raw)throw Error('Immutable rerun evidence conflicts; retained for inspection');
    if(!dry)durableDirectory(dirname(file));
  } else if(!dry)writeDurable(file,raw);
}
/** Frozen initialization contains execution facts, never predecessor proof/custody. */
function validateInitial(run:RunState,b:BatchIdentity,project:string):void {
  const fields=new Set(['iid','project','title','parentIid','executionId','claim','pid','startedAt','stage','stageSince','updatedAt','note','starting','batchMember','ticketHash','sourceVersion','markdownPolicy','stageHistory','historyComplete']);
  if(!run || Object.entries(run).some(([k,v])=>v!==undefined && !fields.has(k)) || run.iid!==String(b.members[0]) || run.project!==project
    || !uuid.test(run.executionId??'') || run.executionId!==run.claim || run.stage!=='implementing' || run.note!=='starting' || run.starting!==false
    || !Number.isSafeInteger(run.pid) || run.pid<=0 || run.historyComplete!==true || !Number.isFinite(Date.parse(run.startedAt??''))
    || run.stageSince!==run.startedAt || run.updatedAt!==run.startedAt || run.stageHistory?.length!==1 || run.stageHistory[0].stage!=='implementing' || run.stageHistory[0].at!==run.startedAt
    || Object.entries(run.stageHistory[0]).some(([k,v])=>v!==undefined && !['stage','at'].includes(k))
    || run.batchMember?.id!==b.id || run.batchMember.repositoryId!==b.repositoryId || run.batchMember.logVersion!==1
    || !Array.isArray(run.batchMember.footprint) || !run.batchMember.footprint.length || run.batchMember.footprint.some(f=>typeof f!=='string')
    || Object.keys(run.batchMember).some(k=>!['id','repositoryId','footprint','policyIdentity','logVersion'].includes(k)))throw Error('Invalid immutable successor initialization');
}
function projectionMatches(raw:string,initial:RunState):boolean {
  const current=JSON.parse(raw);
  return Number.isSafeInteger(current.pid) && current.pid>0 && raw===JSON.stringify({...initial,pid:current.pid},null,2);
}
/** Missing admission is not an empty first run when an original normal execution already exists. */
function retainedLedger(p:Paths,project:string) {
  let state:ReturnType<typeof migrateAdmission>;
  try {state=migrateAdmission(JSON.parse(privateFile(admissionFile(p.state))));}
  catch(e){throw Error(`Preserving rerun needs its retained admission ledger; preserve/reconcile it, never recreate or reset budgets: ${(e as Error).message}`);}
  if(!Number.isSafeInteger(state.generations[project]) || state.generations[project]<1)throw Error('Predecessor normal admission generation missing or unknown; cannot reset budgets');
  return state;
}
/** Reservation survives owner death. A second request never acquires publication authority. */
export function reserveRerun(p:Paths,project:string,b:BatchIdentity):'reserved'|'admitted' {
  const r=b.rerun;
  if(!r || b.members.length!==1)throw Error('Missing exact rerun provenance');
  const iid=b.members[0], store=batchCommandStore(p,project,b.id), initFile=join(store,'initial-run.json');
  const oldDir=batchCommandStore(p,project,r.predecessor), archive=join(oldDir,`member-${iid}`,'run.json');
  const currentInit=lstatSync(initFile,{throwIfNoEntry:false})?JSON.parse(privateFile(initFile)):undefined;
  const old=predecessor(p,project,r.predecessor,iid,r.execution,currentInit?privateFile(archive):undefined);
  if(old.root!==r.root || old.identity.repositoryId!==b.repositoryId || rawDigest(old.raw)!==r.digest)throw Error('Predecessor CAS changed');
  preserveRerun(p,project,b,old.raw,true);
  readOwnedBatch(p,project,r.predecessor);
  // Checkout names predate durable per-execution custody. Conservatively hold on ANY unresolved batch checkout,
  // using the same stripped engine environment as runCheckout; never infer cleanup from a dead controller.
  const cleanup=spawnSync('docker',['container','ls','-aq','--no-trunc','--filter','label=factory.batch.checkout'],{cwd:'/',env:{PATH:process.env.PATH},encoding:'utf8',timeout:10000,maxBuffer:128*1024});
  if(cleanup.error || cleanup.signal || cleanup.status!==0 || cleanup.stdout.trim())throw Error('Batch checkout cleanup active or unknown; preserving rerun held');
  return withAdmission(p.state,tx=>{
    retainedLedger(p,old.tracker.project);
    const key=keyFor(String(iid),old.tracker.project), own=tx.state.claims[key];
    if(currentInit)validateInitial(currentInit,b,old.tracker.project);
    const current=JSON.parse(privateFile(old.file));
    if(currentInit && own?.kind!=='rerun') {
      if(current.executionId!==currentInit.executionId || current.batchMember?.id!==b.id || current.batchMember.repositoryId!==b.repositoryId)throw Error('Rerun projection lost or changed; retained without replay');
      const receipt=join(store,'normal-admitted.json');
      if(own) {
        if(own.kind!=='normal' || own.token!==currentInit.executionId)throw Error('Rerun normal ownership changed; no replay');
        recordRerunAdmission(p,project,b,currentInit,own.at);
      } else if(!lstatSync(receipt,{throwIfNoEntry:false}))throw Error('Rerun admission receipt unavailable; ownership uncertain, execution will not be relaunched');
      else recordRerunAdmission(p,project,b,currentInit);
      return 'admitted';
    }
    if(own?.kind==='rerun') {
      if(JSON.stringify(own.rerun)!==JSON.stringify(r))throw Error(`Predecessor reserved by batch ${own.rerun?.batch}; resume that batch explicitly`);
      const identity={root:b.root,tracker:{kind:old.tracker.kind,host:old.tracker.host??old.tracker.gitlabHost!,project:old.tracker.project}};
      let retired=false;
      for(const [id,entry] of Object.entries(tx.state.entries).filter(([,e])=>admissionConflict(e.project,identity))) {
        // This exact durable rerun fence proves normal conversion/worker launch has NOT occurred. Only its own
        // tagged, positively dead pre-execution entry may hand off; ordinary or post-admission orphans never reap.
        if(entry.rerunBatch!==b.id || JSON.stringify(entry.project)!==JSON.stringify(identity) || ownerState(entry.owner)!=='dead')throw Error('Pre-execution managed entry active, foreign or unknown; explicit transition held');
        immutable(join(store,`entry-preexecution-${id}.retired.json`),JSON.stringify({version:1,rerun:r,entry,reservationToken:own.token,reason:'exact-pre-normal-owner-exited'})+'\n');
        delete tx.state.entries[id];retired=true;
      }
      if(retired)tx.commit();
    } else {
      if(own && claimLive(own))throw Error('Predecessor has active or unknown ownership');
      const exclusion=supervisorExclusion(tx.state,old.tracker.project,b.root);if(exclusion)throw Error(exclusion);
      const identity={root:b.root,tracker:{kind:old.tracker.kind,host:old.tracker.host??old.tracker.gitlabHost!,project:old.tracker.project}};
      if(Object.values(tx.state.entries).some(e=>admissionConflict(e.project,identity)))throw Error('Project has an unsettled managed entry');
      const baselines=readBaselineReservations(p.state);
      if(baselines.some(e=>admissionConflict(e.project,identity)))throw Error('Project held by baseline cleanup');
      // Top-level corrupt state cannot disappear from capacity accounting through readRuns best-effort decoding.
      for(const name of readdirSync(p.state).filter(n=>n.endsWith('.json'))) {
        const row=JSON.parse(privateFile(join(p.state,name)));
        if(!row || typeof row.iid!=='string' || !/^[1-9]\d*$/.test(row.iid) || typeof row.project!=='string' || !row.project
          || keyFor(row.iid,row.project)+'.json'!==name || !['queued','waiting','setup','implementing','verifying','posting','pushing','ci','done','stopped'].includes(row.stage)
          || typeof row.startedAt!=='string' || !Number.isFinite(Date.parse(row.startedAt)) || !Number.isSafeInteger(row.pid)
          || row.executionId!==undefined && !uuid.test(row.executionId))throw Error('Unknown or corrupt shared run envelope; rerun held');
      }
      const runs=readRuns(p.state,false), claims=Object.entries(tx.state.claims).filter(([,c])=>claimLive(c));
      if(claims.some(([,c])=>keyFor('namespace',c.project)===keyFor('namespace',old.tracker.project) || c.kind==='rerun' && c.rerun?.root===b.root) || runs.some(v=>keyFor('namespace',v.project)===keyFor('namespace',old.tracker.project) && !['stopped','done','queued'].includes(v.stage)))throw Error('Project has conflicting active or uncertain work');
      const busy=new Set([...claims.map(([k])=>k),...runs.filter(v=>!['stopped','done','waiting','queued'].includes(v.stage) && (v.pid<=0 || processStart(v.pid)!==null)).map(v=>v.key)]);
      if(busy.size+baselines.length>=old.config.dispatch.maxConcurrent)throw Error('No rerun capacity');
      const exact=predecessor(p,project,r.predecessor,iid,r.execution);
      if(exact.raw!==old.raw)throw Error('Predecessor CAS changed');
      const owner=ownerOf(process.pid);if(!owner.start)throw Error('Rerun owner identity unknown');
      preserveRerun(p,project,b,old.raw,true);
      tx.state.claims[key]={kind:'rerun',token:newToken(),project:old.tracker.project,iid:String(iid),owner,at:new Date().toISOString(),rerun:r};
      tx.commit();
    }
    preserveRerun(p,project,b,old.raw);
    return 'reserved';
  });
}
function preserveRerun(p:Paths,project:string,b:BatchIdentity,raw:string,dry=false) {
  const r=b.rerun!, iid=b.members[0], old=predecessor(p,project,r.predecessor,iid,r.execution,raw), member=join(old.dir,`member-${iid}`);
  const logs=projectLayoutPaths(old.root).logs, scoped=join(logs,`run-${iid}-${r.execution}.log`), legacy=join(logs,`run-${iid}.log`);
  const selected=old.run.batchMember?.logVersion===1?scoped:legacy;
  const existing=lstatSync(member,{throwIfNoEntry:false});
  if(existing && (!existing.isDirectory() || existing.uid!==process.getuid?.() || existing.mode&0o077))throw Error('Unsafe predecessor member namespace');
  const path=lstatSync(selected,{throwIfNoEntry:false})?selected:undefined;
  const log=path?{path,digest:rawDigest(privateFile(path,16<<20,false)),attribution:path===legacy?'legacy-ticket-scoped':'execution-scoped'}:null;
  immutable(join(member,'run.json'),raw,dry);
  immutable(join(member,'provenance.json'),JSON.stringify({version:1,predecessor:r.predecessor,execution:r.execution,digest:r.digest,root:old.root,repositoryId:b.repositoryId,project:old.tracker.project,tracker:{kind:old.tracker.kind,host:old.tracker.host??old.tracker.gitlabHost,project:old.tracker.project},sourceSha:old.identity.sourceSha,destinationRef:old.identity.destinationRef,expectedHead:old.identity.expectedHead,iid,log})+'\n',dry);
}
/** New request only. Failed reservation leaves a named unadmitted intent, never permission to push. */
export function requestRerun(p:Paths,project:string,iid:string,old:string,execution:string,onReserved?:(id:string)=>void):BatchIdentity {
  if(!/^[1-9]\d*$/.test(iid) || !Number.isSafeInteger(Number(iid)) || !uuid.test(old) || !uuid.test(execution))throw Error('Rerun requires one ticket and paired UUID predecessor/execution selectors');
  const owner=batchMemberLocation(p,project,old,Number(iid)), current=JSON.parse(privateFile(join(p.state,keyFor(iid,owner.config.TRACKER.project)+'.json')));
  if(current.project===owner.config.TRACKER.project && current.iid===iid && current.executionId!==execution && uuid.test(current.executionId??'') && uuid.test(current.batchMember?.id??''))throw Error(`Predecessor superseded by batch ${current.batchMember.id}, execution ${current.executionId}; never resubmit the old selector`);
  const prior=predecessor(p,project,old,Number(iid),execution);
  const held=retainedLedger(p,prior.tracker.project).claims[keyFor(iid,prior.tracker.project)];
  if(held?.kind==='rerun')throw Error(`Predecessor reserved by batch ${held.rerun?.batch}; resume that batch explicitly`);
  if(held && claimLive(held))throw Error('Predecessor has active or unknown ownership');
  const r:RerunBinding={batch:randomUUID(),predecessor:old,execution,digest:rawDigest(prior.raw),root:prior.root};
  const b=prepareBatch(p,project,[iid],r);
  onReserved?.(b.id);
  reserveRerun(p,project,b);return b;
}
/** An immutable normal-conversion receipt is written before returning any launch authority. It never authorizes replay. */
export function recordRerunAdmission(p:Paths,project:string,b:BatchIdentity,run:RunState,admittedAt?:string):void {
  const file=join(batchCommandStore(p,project,b.id),'normal-admitted.json');
  const at=admittedAt??JSON.parse(privateFile(file)).admittedAt;
  if(typeof at!=='string' || !Number.isFinite(Date.parse(at)))throw Error('Normal admission receipt timestamp unknown; no replay');
  immutable(file,JSON.stringify({version:1,batch:b.id,execution:run.executionId,predecessor:b.rerun!.predecessor,predecessorExecution:b.rerun!.execution,digest:b.rerun!.digest,admittedAt:at})+'\n');
  // Only a confirmed normal conversion emits admission, never the provisional current projection. Stable IDs make
  // receipt recovery idempotent without backfilling/inventing any predecessor admission or stop.
  const observation={project:run.project!,ticket:run.iid,executionId:run.executionId,identityComplete:true,observedAt:at,origin:'runner' as const,reasonCode:'unspecified' as const,to:run.stage};
  observeEvent(p.state,{...observation,eventKind:'execution-admitted',eventId:eventIdFor('execution-admitted',run.executionId!)});
  observeEvent(p.state,{...observation,eventKind:'stage-changed',eventId:eventIdFor('rerun-initial-stage',run.executionId!)});
}
/** Exact fresh initialization under the shared mutex. Replay preserves frozen fields/bytes except adoption of the actual new host PID. */
export function prepareRerunRun(p:Paths,project:string,b:BatchIdentity,candidate:RunState,current:RunState|undefined):RunState {
  const r=b.rerun!;
  if(!r)throw Error('No preserving transition');
  const archive=join(batchCommandStore(p,project,r.predecessor),`member-${b.members[0]}`,'run.json'), raw=privateFile(archive);
  if(rawDigest(raw)!==r.digest)throw Error('Immutable predecessor digest mismatch');
  predecessor(p,project,r.predecessor,b.members[0],r.execution,raw);
  const file=initialRunFile(p,project,b.id), exists=lstatSync(file,{throwIfNoEntry:false}), initial=exists?JSON.parse(privateFile(file)):candidate;
  for(const field of ['iid','project','title','ticketHash','parentIid','executionId','claim','starting','stage'])if(initial[field]!==candidate[field])throw Error('Rerun initialization changed; explicit reconciliation required');
  if(JSON.stringify(initial.batchMember)!==JSON.stringify(candidate.batchMember))throw Error('Rerun policy/footprint changed during initialization');
  const bytes=privateFile(join(p.state,keyFor(candidate.iid,candidate.project)+'.json'));
  if(current?.executionId===r.execution) {if(bytes!==raw)throw Error('Predecessor CAS changed');}
  else if(!exists || !projectionMatches(bytes,initial))throw Error('Projected initialization changed; never replay a normal admitted run');
  validateInitial(initial,b,candidate.project!);
  immutable(file,JSON.stringify(initial,null,2));
  return {...initial,pid:candidate.pid};
}
/** Read the immutable initialization receipt, never derive it from an old or subsequently changed projection. */
export function initialRunFile(p:Paths,project:string,batch:string):string {return join(batchCommandStore(p,project,batch),'initial-run.json');}
