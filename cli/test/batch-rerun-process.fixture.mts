// IPC-gated source transaction driver. Deterministic syscall boundary faults never contact a real engine or tracker.
import fs from 'node:fs';
import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
process.send?.({ready:true});
process.once('message',async(message:any)=>{
  let fired=false,projectionRenamed=false;
  const fault=()=>{fired=true;if(message.fault==='projection')throw Error('fixture fsync-after-rename uncertainty');process.kill(process.pid,'SIGKILL');};
  const rename=fs.renameSync;
  fs.renameSync=(from,to)=>{
    rename(from,to);
    const file=String(to);
    if(fired)return;
    if(message.fault==='intent' && /\/batch.json$/.test(file) && JSON.parse(fs.readFileSync(file,'utf8')).version===3)fault();
    if(message.fault==='archive' && /\/member-1\/run.json$/.test(file))fault();
    if(message.fault==='ref' && /\/batch.json$/.test(file)) {const r=JSON.parse(fs.readFileSync(file,'utf8'));if(r.version===3&&r.phase==='ready')fault();}
    if(file===message.p.state+'/org_project--1.json') {
      if(message.fault==='projection-death')fault();
      if(message.fault==='projection')projectionRenamed=true;
    }
    if(['reservation','conversion'].includes(message.fault) && file===message.p.state+'/admission/state.json') {
      const c=JSON.parse(fs.readFileSync(file,'utf8')).claims['org_project--1'];
      if(c?.kind===(message.fault==='reservation'?'rerun':'normal'))fault();
    }
  };
  const sync=fs.fsyncSync;
  fs.fsyncSync=fd=>{if(projectionRenamed && !fired && fs.fstatSync(fd).isDirectory())fault();sync(fd);};
  const spawn=childProcess.spawnSync;
  childProcess.spawnSync=((command:any,args:any,options:any)=>{
    if(message.fault==='marked-push' && command==='git' && args.includes('push'))fault();
    return spawn(command,args,options);
  }) as typeof childProcess.spawnSync;
  syncBuiltinESMExports();
  try {
    let result:any;
    if(message.action==='request') {
      const {requestRerun}=await import('../src/batch-rerun.mts');
      result=requestRerun(message.p,'project','1',message.old,message.execution);
    } else if(message.action==='stale') {
      const board=await import('../../board/board.mts');
      const file=message.p.state+'/org_project--1.json', before=fs.readFileSync(file,'utf8');
      board.setProject('org/project');board.holdClaim(message.execution);
      board.setStage('1',{stage:'stopped',note:'stale predecessor writer'});board.removeRun('1',message.execution);
      board.holdClaim(undefined);board.setStage('1',{stage:'queued',note:'tokenless stale writer'});
      const queued=board.queueModelProblem('1',{note:'stale queue'});
      const merged=board.markMergedOutside('1','implementing',{number:1,url:'https://fixture.invalid/not-authority',mergedAt:'now',matchedBy:'title'});
      board.readRuns(message.p.state);
      result={queued,merged,unchanged:fs.readFileSync(file,'utf8')===before};
    } else if(message.action==='direct-old') {
      const {dispatchBatch}=await import('../src/batch-dispatch.mts');
      result=await dispatchBatch(message.p,'project',message.old);
    } else {
      const {continueBatch}=await import('../src/batch-journey.mts');
      result=await continueBatch(message.p,'project',message.batch);
    }
    process.send?.({ok:true,result,fired},()=>process.exit(0));
  } catch(error) {process.send?.({ok:false,error:(error as Error).message,fired},()=>process.exit(0));}
});
