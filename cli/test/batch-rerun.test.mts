// One installed offline two-execution journey proves command/runtime/Git wiring; local policy matrices stay cheap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, fork, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, readdirSync, writeFileSync, rmSync, mkdirSync, mkdtempSync, cpSync, chmodSync, symlinkSync, linkSync, existsSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { readAdmission as oldV2Read, withAdmission as oldV2Write } from './admission-v2.fixture.mts';
import { batchMemberLocation } from '../src/batch.mts';
import { preProposalRun } from '../src/batch-rerun.mts';
import { batchMemberHasGateState } from '../../orchestrator/batch-review.mts';
import { emptyAdmission, migrateAdmission, claimLive, releaseClaim, transferClaim, withAdmission, claimManagedEntry, readAdmission, ownerOf } from '../../board/admission.mts';
import { claimRun } from '../../board/board.mts';
import { exportEvents } from '../../board/execution-events.mts';
import { batchJourney } from './batch-journey-fixture.mts';

const oldId='11111111-1111-4111-8111-111111111111', execution='22222222-2222-4222-8222-222222222222', successor='33333333-3333-4333-8333-333333333333';
const batch={version:2 as const,id:oldId,root:'/fixture',repository:'github:fixture/org/r',repositoryId:'R',members:[1],sourceSha:'a'.repeat(40),baseRef:'refs/heads/main',expectedHead:'a'.repeat(40),destinationRef:`refs/heads/factory/batch/${oldId}`};
const stopped=()=>({iid:'1',project:'org/r',stage:'stopped',stageSince:'2026-01-01',updatedAt:'2026-01-01',startedAt:'2026-01-01',executionId:execution,pid:2147483647,batchMember:{id:oldId,repositoryId:'R',footprint:['*']}});
test('pre-proposal policy refuses active, candidate, consumed authority, cleanup, unknown and legacy rows',()=>{
  const check=(run:any)=>preProposalRun(run,1,batch,execution,'org/r');
  check(stopped());
  for(const stage of ['queued','waiting','setup','implementing','verifying','pushing','done'])assert.throws(()=>check({...stopped(),stage}));
  for(const field of ['branch','claim','verification','delivery','payloadCustody','recovery','acceptanceBaseline','implementationBaseSha','implementationModel','verdict','mergedAt','unknownCleanup'])assert.throws(()=>check({...stopped(),[field]:'present'}),field);
  for(const patch of [{executionId:undefined},{executionId:successor},{project:'foreign'},{iid:'2'},{starting:true},{batchMember:{...stopped().batchMember,attempt:'attempt'}},{batchMember:{...stopped().batchMember,gate:'approved'}},{batchMember:{...stopped().batchMember,repositoryId:'foreign'}},{stageHistory:[{stage:'verifying'}]},{historyComplete:false},{startedAt:'invalid'},{stopDiagnostics:{phase:'tool',secret:'unknown'}},{stageHistory:null},{stageHistory:0},{title:{candidate:'hidden'}}])assert.throws(()=>check({...stopped(),...patch}));
});
test('passive gate state inspection includes ready deltas and all attempts without changing bytes',t=>{
  const dir=mkdtempSync(join(tmpdir(),'rerun-gate-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'batch-review.sqlite'), db=new DatabaseSync(file), project='github://fixture/org/r', scope=JSON.stringify([project,oldId,1]);
  db.exec('CREATE TABLE attempts(id TEXT, scope TEXT); CREATE TABLE ready_deltas(scope TEXT,payload TEXT)');db.close();chmodSync(file,0o600);
  assert.equal(batchMemberHasGateState(dir,project,oldId,1),false);
  for(const table of ['attempts','ready_deltas']){
    const db=new DatabaseSync(file);db.prepare(table==='attempts'?'INSERT INTO attempts VALUES(?,?)':'INSERT INTO ready_deltas VALUES(?,?)').run(...(table==='attempts'?['rejected',scope]:[scope,'{}']));db.close();
    const before=readFileSync(file);assert.equal(batchMemberHasGateState(dir,project,oldId,1),true);assert.deepEqual(readFileSync(file),before);
    const clear=new DatabaseSync(file);clear.exec(`DELETE FROM ${table}`);clear.close();
  }
  writeFileSync(file,'corrupt');assert.throws(()=>batchMemberHasGateState(dir,project,oldId,1));
});
test('v3 transition authority survives death and fences capacity, project, generic transfer and release without charging budgets',t=>{
  const dir=mkdtempSync(join(tmpdir(),'rerun-admission-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const root=join(dir,'root'), otherRoot=join(dir,'other');mkdirSync(root);mkdirSync(otherRoot);
  const s=emptyAdmission(), binding={batch:successor,predecessor:oldId,execution,digest:'a'.repeat(64),root};
  s.generations['org/r']=9;s.recovery['org/r']={admitted:3,pending:[]};
  s.claims['org_r--1']={kind:'rerun',token:successor,project:'org/r',iid:'1',owner:{pid:2147483647,start:'saved-dead-start'},at:'now',rerun:binding};
  assert.equal(claimLive(s.claims['org_r--1']),true);
  withAdmission(dir,tx=>{Object.assign(tx.state,s);tx.commit()});
  const raw=readFileSync(join(dir,'admission/state.json'));
  assert.throws(()=>oldV2Read(dir),/Unsupported admission/);assert.throws(()=>oldV2Write(dir,tx=>tx.commit()),/Unsupported admission/);
  assert.deepEqual(readFileSync(join(dir,'admission/state.json')),raw,'an actual old v2 writer cannot erase a v3 fence');
  assert.equal(releaseClaim(dir,'org_r--1',successor),false);assert.equal(transferClaim(dir,'org_r--1',successor,process.pid),false);
  assert.equal(claimRun({dir,projectRoot:otherRoot,project:'other',iid:'2',pid:process.pid,cap:1}).ok,false);
  assert.equal(claimRun({dir,projectRoot:root,project:'org/r',iid:'2',pid:process.pid,cap:99}).ok,false);
  assert.equal(claimRun({dir,projectRoot:otherRoot,project:'org_r',iid:'2',pid:process.pid,cap:99}).ok,false,'a colliding sanitized namespace is still a project handoff fence');
  assert.throws(()=>claimManagedEntry(dir,{root,tracker:{kind:'github',host:'fixture',project:'org/r'}}),/rerun/);
  assert.deepEqual(readAdmission(dir).generations,s.generations);assert.deepEqual(readAdmission(dir).recovery,s.recovery);
  for(const version of [1,2])assert.throws(()=>migrateAdmission({...s,version}));
  for(const patch of [{digest:'bad'},{batch:oldId},{root:'relative'}])assert.throws(()=>migrateAdmission({...s,claims:{'org_r--1':{...s.claims['org_r--1'],rerun:{...binding,...patch}}}}));
  for(const version of [1,2]){
    const legacy:any={...emptyAdmission(),version};if(version===1){delete legacy.entries;delete legacy.supervisorHolds;}
    assert.equal(migrateAdmission(legacy).version,3);
  }
});
const hash=(file:string)=>createHash('sha256').update(readFileSync(file)).digest('hex');
async function driver(t:any,root:string,env:Record<string,string>) {
  const child=fork(new URL('./batch-rerun-process.fixture.mts',import.meta.url),[],{cwd:root,env,stdio:['ignore','pipe','pipe','ipc']});
  t.after(()=>{if(child.exitCode===null && child.signalCode===null)child.kill('SIGKILL');});
  let output='',result:any;child.stdout!.on('data',b=>output+=b);child.stderr!.on('data',b=>output+=b);
  child.on('message',(message:any)=>{if(!message.ready)result=message;});
  const exited=once(child,'exit');await once(child,'message');
  return async(message:any)=>{child.send(message);const [code,signal]=await exited;return {code,signal,pid:child.pid,...result,output};};
}
test('one durable winner survives owner death and every pre-execution store boundary; normal conversion never relaunches',async t=>{
  await batchJourney(t,async({p,root,env,git,server,cli,agents})=>{
    writeFileSync(join(p.home,'preproposal-stop'),'stop');
    const first=await cli(['submit','project','1'],{UNBLOCK:'1'}), raw=readFileSync(join(p.state,'org_project--1.json')), old=JSON.parse(raw.toString());
    const before=agents.entries(), generation=readAdmission(p.state).generations['org/project'];
    const backup=join(p.home,'initial-state');cpSync(p.state,backup,{recursive:true});
    const message={p,old:first.id,execution:old.executionId};
    const scope=JSON.stringify(['github://fixture.invalid/org/project',first.id,1]);
    const cases:[string,(state:string)=>void][]=[
      ['foreign row',state=>{const file=join(state,'org_project--1.json');writeFileSync(file,JSON.stringify({...old,project:'foreign/repo'}));}],
      ['legacy identity',state=>{const file=join(state,'org_project--1.json'),r={...old};delete r.executionId;writeFileSync(file,JSON.stringify(r));}],
      ['corrupt raw',state=>writeFileSync(join(state,'org_project--1.json'),'{corrupt')],
      ['unknown shared row',state=>writeFileSync(join(state,'foreign--2.json'),'{}',{mode:0o600})],
      ['corrupt admission',state=>writeFileSync(join(state,'admission/state.json'),'{corrupt')],
      ['absent admission',state=>rmSync(join(state,'admission/state.json'))],
      ['missing generation',state=>withAdmission(state,tx=>{delete tx.state.generations['org/project'];tx.commit()})],
      ['zero generation',state=>withAdmission(state,tx=>{tx.state.generations['org/project']=0;tx.commit()})],
      ['unsafe admission link',state=>{const file=join(state,'admission/state.json');rmSync(file);symlinkSync(join(backup,'admission/state.json'),file);}],
      ['unknown batch schema',state=>{const file=join(state,'batches',first.id,'batch.json'),b=JSON.parse(readFileSync(file,'utf8'));b.version=99;writeFileSync(file,JSON.stringify(b));}],
      ['unsafe symlink',state=>{const file=join(state,'org_project--1.json');rmSync(file);symlinkSync(join(backup,'org_project--1.json'),file);}],
      ['unsafe hardlink',state=>linkSync(join(state,'org_project--1.json'),join(state,'alias'))],
      ['ready delta',state=>{const db=new DatabaseSync(join(state,'batches',first.id,'batch-review.sqlite'));db.prepare('INSERT INTO ready_deltas VALUES(?,?)').run(scope,'{}');db.close();}],
      ['consumed attempt',state=>{const db=new DatabaseSync(join(state,'batches',first.id,'batch-review.sqlite'));db.prepare('INSERT INTO attempts(id,scope,binding,rejected,result) VALUES(?,?,?,?,?)').run('rejected',scope,'{}',1,'{}');db.close();}],
      ['foreign gate scope',state=>{const db=new DatabaseSync(join(state,'batches',first.id,'batch-review.sqlite'));db.prepare('INSERT INTO ready_deltas VALUES(?,?)').run(JSON.stringify(['github://foreign/org/r',first.id,1]),'{}');db.close();}],
      ['absent gate journal',state=>rmSync(join(state,'batches',first.id,'batch-review.sqlite'))],
      ['uncertain gate writer',state=>writeFileSync(join(state,'batches',first.id,'batch-review.sqlite-journal'),'unknown')],
      ['corrupt gate journal',state=>writeFileSync(join(state,'batches',first.id,'batch-review.sqlite'),'corrupt')],
      ['candidate handoff',state=>{const file=join(state,'batches',first.id,'handoff.json'),h=JSON.parse(readFileSync(file,'utf8'));h.outcomes[0].candidate=first.sourceSha;writeFileSync(file,JSON.stringify(h));}],
      ['partial publication',state=>{const dir=join(state,'batches',first.id,'member-1');mkdirSync(dir,{mode:0o700});writeFileSync(join(dir,'delivery.json'),'{"state":"unknown"}',{mode:0o600});}],
      ['conflicting snapshot',state=>{const dir=join(state,'batches',first.id,'member-1');mkdirSync(dir,{mode:0o700});writeFileSync(join(dir,'run.json'),'other',{mode:0o600});}],
      ['live ownership',state=>withAdmission(state,tx=>{tx.state.claims['org_project--1']={kind:'normal',token:execution,project:'org/project',iid:'1',owner:ownerOf(process.pid),at:'now'};tx.commit();})],
      ['unknown ownership',state=>withAdmission(state,tx=>{tx.state.claims['org_project--1']={kind:'normal',token:execution,project:'org/project',iid:'1',owner:{pid:process.pid},at:'now'};tx.commit();})],
      ['capacity',state=>withAdmission(state,tx=>{for(let i=0;i<batchMemberLocation(p,'project',first.id,1).config.dispatch.maxConcurrent;i++)tx.state.claims[`other--${i+1}`]={kind:'normal',token:execution,project:'other',iid:String(i+1),owner:ownerOf(process.pid),at:'now'};tx.commit();})],
    ];
    const refs=git(server,'for-each-ref','--format=%(refname)','refs/heads/factory/batch');
    for(const [name,mutate] of cases)await t.test(name,async()=>{
      const state=join(p.home,'negative-'+name.replaceAll(' ','-'));cpSync(backup,state,{recursive:true});mutate(state);
      const ledger=join(state,'admission/state.json'), beforeState=existsSync(ledger)?readFileSync(ledger):undefined, beforeRun=readFileSync(join(state,'org_project--1.json'));
      const execute=await driver(t,root,{...env,SANDCASTLE_STATE_DIR:state,UNBLOCK:'1'}), rejected=await execute({...message,p:{...p,state},action:'request'});
      assert.equal(rejected.ok,false,JSON.stringify(rejected));assert.deepEqual(readFileSync(join(state,'org_project--1.json')),beforeRun);
      assert.deepEqual(existsSync(ledger)?readFileSync(ledger):undefined,beforeState);assert.equal(git(server,'for-each-ref','--format=%(refname)','refs/heads/factory/batch'),refs);
      assert.deepEqual(agents.entries(),before);
    });
    await t.test('active and unknown checkout cleanup refuse before shared reservation or a remote ref',async()=>{
      const state=join(p.home,'cleanup-state');cpSync(backup,state,{recursive:true});
      const record=join(p.home,'batch-fixture-bin/containers','9'.repeat(64));
      const reject=async(path:string)=>{
        const execute=await driver(t,root,{...env,PATH:path,SANDCASTLE_STATE_DIR:state,UNBLOCK:'1'}), result=await execute({...message,p:{...p,state},action:'request'});
        assert.equal(result.ok,false,JSON.stringify(result));assert.match(result.error,/cleanup active or unknown/);
        assert.equal(Object.keys(readAdmission(state).claims).length,0);assert.equal(git(server,'for-each-ref','--format=%(refname)','refs/heads/factory/batch'),refs);
      };
      writeFileSync(record,JSON.stringify({row:{Name:'/factory-batch-unresolved'}}));
      try {await reject(env.PATH);}finally{rmSync(record);}
      const bin=join(p.home,'unknown-engine');mkdirSync(bin);writeFileSync(join(bin,'docker'),'#!/bin/sh\nexit 17\n',{mode:0o700});await reject(bin+':'+env.PATH);
      assert.deepEqual(agents.entries(),before);
    });
    const orphan=await driver(t,root,{...env,UNBLOCK:'1'});
    assert.equal((await orphan({...message,action:'request',fault:'intent'})).signal,'SIGKILL');
    assert.deepEqual(readFileSync(join(p.state,'org_project--1.json')),raw);assert.equal(Object.keys(readAdmission(p.state).claims).length,0);
    const orphanId=readdirSync(join(p.state,'batches')).find(id=>id!==first.id)!;
    const a=await driver(t,root,{...env,UNBLOCK:'1'}), b=await driver(t,root,{...env,UNBLOCK:'1'});
    const raced=await Promise.all([a({...message,action:'request',fault:'reservation'}),b({...message,action:'request',fault:'reservation'})]);
    assert.equal(raced.filter(r=>r.signal==='SIGKILL').length,1,JSON.stringify(raced));
    assert.equal(raced.filter(r=>r.ok===false && /reserved by batch/.test(r.error)).length,1,JSON.stringify(raced));
    const reserved=readAdmission(p.state).claims['org_project--1'];assert.equal(reserved.kind,'rerun');
    const id=reserved.rerun!.batch;
    await t.test('named resume never recreates a lost shared ledger or resets its prior generation',async()=>{
      const file=join(p.state,'admission/state.json'), bytes=readFileSync(file);rmSync(file);
      try {
        const execute=await driver(t,root,{...env,UNBLOCK:'1'}), refused=await execute({...message,action:'resume',batch:id});
        assert.equal(refused.result.status,'held');assert.match(refused.result.error,/retained admission ledger/);assert.equal(existsSync(file),false);
        assert.deepEqual(agents.entries(),before);assert.equal(git(server,'for-each-ref','--format=%(refname)','refs/heads/factory/batch'),refs);
      } finally {writeFileSync(file,bytes,{mode:0o600});}
    });
    const unadmitted=await driver(t,root,{...env,UNBLOCK:'1'}), denied=await unadmitted({...message,action:'resume',batch:orphanId});
    assert.equal(denied.result.status,'held');assert.match(denied.result.error,/reserved by batch/);
    assert.equal(readAdmission(p.state).generations['org/project'],generation);
    let interruptedEntry:string|undefined;
    for(const fault of ['archive','ref','projection-death','projection','conversion']) {
      const execute=await driver(t,root,{...env,UNBLOCK:'1'}), result=await execute({...message,action:'resume',batch:id,fault});
      if(fault==='projection'){assert.equal(result.ok,true,result.output);assert.equal(result.fired,true);assert.equal(result.result.status,'held');}
      else assert.equal(result.signal,'SIGKILL',JSON.stringify(result));
      assert.deepEqual(agents.entries(),before,`no worker at ${fault}`);
      const state=readAdmission(p.state);
      assert.equal(state.generations['org/project'],generation+(fault==='conversion'?1:0));
      assert.equal(state.claims['org_project--1'].kind,fault==='conversion'?'normal':'rerun');
      if(fault==='projection-death'){
        interruptedEntry=Object.values(state.entries).find(e=>e.rerunBatch===id)!.id;
        const file=join(p.state,'batches',id,'initial-run.json'), bytes=readFileSync(file), damaged=JSON.parse(bytes.toString());
        damaged.stageHistory[0].candidate='unknown-authority';writeFileSync(file,JSON.stringify(damaged));
        const reject=await driver(t,root,{...env,UNBLOCK:'1'}), refused=await reject({...message,action:'resume',batch:id});
        assert.equal(refused.result.status,'held');assert.match(refused.result.error,/Invalid immutable successor initialization/);
        assert.equal(readAdmission(p.state).claims['org_project--1'].kind,'rerun');writeFileSync(file,bytes);
      }
      if(fault==='projection'){
        assert.equal(state.entries[interruptedEntry!],undefined);
        assert.ok(readFileSync(join(p.state,'batches',id,`entry-preexecution-${interruptedEntry}.retired.json`),'utf8').includes('exact-pre-normal-owner-exited'));
        const stale=await driver(t,root,{...env,UNBLOCK:'1'}), checked=await stale({...message,action:'stale'});
        assert.deepEqual(checked.result,{queued:false,merged:false,unchanged:true},checked.output);
      }
      if(fault==='conversion')assert.equal(JSON.parse(readFileSync(join(p.state,'org_project--1.json'),'utf8')).pid,result.pid,'replayed initialization adopts the actual normal owner, not the dead initializer');
    }
    const interrupted=JSON.parse(readFileSync(join(p.state,'org_project--1.json'),'utf8'));
    assert.equal(exportEvents(p.state,{project:'org/project',ticket:'1'}).events.filter(e=>e.executionId===interrupted.executionId&&e.eventKind==='execution-admitted').length,0,'provisional projection is not an admitted telemetry fact');
    const final=await cli(['resume','project',id],{UNBLOCK:'1'});assert.equal(final.status,'held',JSON.stringify(final));
    assert.deepEqual(agents.entries(),before,'normal-admitted interrupted execution cannot launch on resume');
    assert.equal(readAdmission(p.state).generations['org/project'],generation+1);
    assert.equal(exportEvents(p.state,{project:'org/project',ticket:'1'}).events.filter(e=>e.executionId===interrupted.executionId&&e.eventKind==='execution-admitted').length,1,'exact normal claim/receipt reconciles the one new admission identity');
    assert.deepEqual(readFileSync(join(p.state,'batches',first.id,'member-1/run.json')),raw);
    assert.equal(git(server,'rev-parse',first.destinationRef),first.sourceSha);
    assert.equal(git(server,'rev-parse',`refs/heads/factory/batch/${id}`),first.sourceSha);
    const oldRoute=await driver(t,root,{...env,UNBLOCK:'1'});assert.equal((await oldRoute({...message,action:'direct-old'})).ok,true);
    assert.deepEqual(await cli(['resume','project',first.id]),first);assert.deepEqual(agents.entries(),before);
    // A marked but unconfirmed push cannot be guessed away, even when the destination is still absent.
    const uncertainState=join(p.home,'uncertain-state');cpSync(backup,uncertainState,{recursive:true});
    const uncertainP={...p,state:uncertainState}, uncertainEnv={...env,SANDCASTLE_STATE_DIR:uncertainState,UNBLOCK:'1'};
    const request=await driver(t,root,uncertainEnv), next=await request({...message,p:uncertainP,action:'request'});assert.equal(next.ok,true,next.output);
    const marked=await driver(t,root,uncertainEnv);assert.equal((await marked({...message,p:uncertainP,action:'resume',batch:next.result.id,fault:'marked-push'})).signal,'SIGKILL');
    const held=await driver(t,root,uncertainEnv), result=await held({...message,p:uncertainP,action:'resume',batch:next.result.id});
    assert.equal(result.result.status,'held');assert.equal(readAdmission(uncertainState).claims['org_project--1'].kind,'rerun');
    assert.equal(readAdmission(uncertainState).generations['org/project'],generation);assert.deepEqual(agents.entries(),before);
  });
});
test('copied batch submit explicitly preserves a stopped execution and delivers exactly one fresh successor',async t=>{
  await batchJourney(t,async({p,root,server,git,cli,agents,env})=>{
    const stop=join(p.home,'preproposal-stop');writeFileSync(stop,'stop');
    const first=await cli(['submit','project','1'],{UNBLOCK:'1'});
    assert.equal(first.status,'handed-off',JSON.stringify(first));
    assert.equal(first.outcomes[0].status,'stopped');assert.equal(first.outcomes[0].gate,'not-observed');
    const run=join(p.state,'org_project--1.json'), produced=JSON.parse(readFileSync(run,'utf8'));
    // Represent the previous writer's legacy layout in this disposable fixture, BEFORE the preservation baseline.
    // The first stop still traverses the installed producer; no old writer or live record is modified.
    const oldLog=join(root,'.factory/logs','run-1.log');
    renameSync(join(root,'.factory/logs',`run-1-${produced.executionId}.log`),oldLog);chmodSync(oldLog,0o644);
    delete produced.batchMember.logVersion;writeFileSync(run,JSON.stringify(produced,null,2));
    const raw=readFileSync(run), old=JSON.parse(raw.toString());
    const dir=join(p.state,'batches',first.id);
    const files=readdirSync(dir,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>join(e.parentPath,e.name));
    const hashes=new Map(files.map(file=>[file,hash(file)]));
    const oldLogHash=hash(oldLog);
    rmSync(stop);
    const freshSource=git(root,'commit-tree',git(root,'rev-parse',first.sourceSha+'^{tree}'),'-p',first.sourceSha,'-m','fresh configured source');
    git(root,'push','origin',`${freshSource}:refs/heads/main`);
    const second=await cli(['submit','project','1','--rerun-from',first.id,'--execution',old.executionId],{UNBLOCK:'1'});
    assert.equal(second.status,'handed-off',JSON.stringify(second));assert.equal(second.outcomes[0].status,'merged',JSON.stringify(second));
    const fresh=JSON.parse(readFileSync(run,'utf8'));
    assert.notEqual(first.id,second.id);assert.notEqual(old.executionId,fresh.executionId);assert.equal(fresh.batchMember.id,second.id);
    assert.equal(fresh.stopDiagnostics,undefined);assert.equal(fresh.implementationModel,undefined);
    assert.deepEqual(readFileSync(join(dir,'member-1/run.json')),raw);
    assert.equal(git(server,'rev-parse',first.destinationRef),first.sourceSha);
    assert.equal(git(server,'rev-parse',second.destinationRef),second.outcomes[0].candidate);
    assert.equal(git(server,'rev-parse','main'),freshSource);assert.equal(second.sourceSha,freshSource);assert.equal(git(server,'rev-parse',second.outcomes[0].candidate+'^'),freshSource);
    assert.equal(hash(oldLog),oldLogHash);for(const [file,digest]of hashes)assert.equal(hash(file),digest,file);
    const events=agents.entries();
    assert.deepEqual(await cli(['resume','project',first.id]),first);
    assert.deepEqual(agents.entries(),events);
    for(const [file,digest]of hashes)assert.equal(hash(file),digest,file);
    assert.equal(hash(oldLog),oldLogHash);
    const newLog=join(root,'.factory/logs',`run-1-${fresh.executionId}.log`);
    assert.match(readFileSync(newLog,'utf8'),new RegExp(`execution ${fresh.executionId}`));
    const command=(...args:string[])=>execFileSync(process.execPath,[p.bin,...args],{env,cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
    assert.equal(command('logs','1','--project','project'),readFileSync(newLog,'utf8'));
    const archivedLog=spawnSync(process.execPath,[p.bin,'logs','1','--project','project','--batch',first.id],{env,cwd:root,encoding:'utf8'});
    assert.equal(archivedLog.status,0,archivedLog.stderr);assert.equal(archivedLog.stdout,readFileSync(oldLog,'utf8'));assert.match(archivedLog.stderr,/legacy ticket-scoped log/);
    const provenance=JSON.parse(readFileSync(join(dir,'member-1/provenance.json'),'utf8'));
    assert.equal(provenance.log.attribution,'legacy-ticket-scoped');assert.equal(provenance.log.digest,oldLogHash);assert.equal(statSync(oldLog).mode&0o777,0o644);
    assert.equal(command('logs','1','--project','project','--batch',second.id),readFileSync(newLog,'utf8'));
    const telemetry=exportEvents(p.state,{project:'org/project',ticket:'1'}).events;
    assert.equal(telemetry.filter(e=>e.executionId===old.executionId&&e.eventKind==='execution-admitted').length,1);
    assert.equal(telemetry.filter(e=>e.executionId===old.executionId&&e.to==='stopped').length,1);
    assert.equal(telemetry.filter(e=>e.executionId===fresh.executionId&&e.eventKind==='execution-admitted').length,1);
    const selected=command('tick','--project','project','--batch',first.id);assert.deepEqual(JSON.parse(selected),first);
    assert.deepEqual(agents.entries(),events);
    const archived=join(dir,'member-1/run.json');writeFileSync(archived,'corrupt');
    const corrupt=spawnSync(process.execPath,[p.bin,'logs','1','--project','project','--batch',first.id],{env,cwd:root,encoding:'utf8'});
    assert.notEqual(corrupt.status,0);assert.equal(corrupt.stdout,'');writeFileSync(archived,raw);
    const repeated=spawnSync(process.execPath,[p.bin,'batch','submit','project','1','--rerun-from',first.id,'--execution',old.executionId],{env,cwd:root,encoding:'utf8'});
    assert.notEqual(repeated.status,0);assert.deepEqual(agents.entries(),events);
    const currentRaw=readFileSync(join(p.state,'org_project--1.json'));
    for(const args of [['1','--rerun-from',first.id],['1','--execution',old.executionId],['1','2','--rerun-from',first.id,'--execution',old.executionId],['1','--rerun-from','bad','--execution',old.executionId]]) {
      const invalid=spawnSync(process.execPath,[p.bin,'batch','submit','project',...args],{env,cwd:root,encoding:'utf8'});
      assert.notEqual(invalid.status,0);assert.equal(invalid.stdout,'');assert.deepEqual(readFileSync(join(p.state,'org_project--1.json')),currentRaw);
    }
  });
});
