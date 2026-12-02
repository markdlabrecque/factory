// Pure session accounting with scripted process output, real private history validation and a deterministic clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { providerSession, type ProcessResult, type RoleResult } from './batch-sandbox.mts';
import { stopDiagnostics } from '../board/execution-events.mts';
const READ='{"tool":"read","args":{"side":"candidate","path":"board/install.test.mts"}}';
type Step=Partial<ProcessResult>&{corrupt?:boolean;throws?:boolean;advance?:number;failure?:'answer-limit'};
async function session(steps:Step[],tool:()=>unknown=()=>({content:'fixture'}),initial='fixture',timeout?:number,aborted=false){
  let n=0,time=100;
  return providerSession('openai/fixture',()=> 'fixture-secret',tool,send=>send(initial,timeout),aborted?AbortSignal.abort():undefined,{
    now:()=>time,
    turn:async(home,_model,_credential,prompt,args)=>{
      const step=steps[n++];assert.ok(step,'unexpected provider turn');time+=step.advance??0;
      if(step.throws)throw Error('arbitrary exception /secret/path Bearer stolen fixture-secret');
      const dir=args[0]==='--session-dir',file=dir?join(args[1],'fixture.jsonl'):args[1];
      if(dir)writeFileSync(file,JSON.stringify({type:'session',version:3,id:'fixture',cwd:home})+'\n');
      const prior=readFileSync(file,'utf8').trim().split('\n').length-1;
      const stdout=step.stdout??READ;
      for(const [i,message] of [{role:'user',content:prompt},{role:'assistant',content:stdout}].entries()){
        const id=prior+i+1;appendFileSync(file,JSON.stringify({type:'message',id:String(id),parentId:id===1?null:String(id-1),message})+'\n');
      }
      if(step.corrupt)appendFileSync(file,'invalid history\n');
      return {exit:step.exit===undefined?0:step.exit,stdout,stderr:step.stderr??'',...(step.failure?{failure:step.failure}:{})};
    }
  });
}
function stopped(r:RoleResult,code:string,requests:number,services:number){
  assert.equal(r.stop?.code,code);assert.equal(r.stop?.diagnostics?.toolRequests,requests);assert.equal(r.stop?.diagnostics?.toolServices,services);
  assert.deepEqual(stopDiagnostics(r.stop?.diagnostics),r.stop?.diagnostics);return r.stop!.diagnostics!;
}
test('exact saved read is serviced, then done is terminal; 32 services still allow final done',async()=>{
  for(const count of [1,32]){
    let services=0;
    const r=await session([...Array.from({length:count},()=>({stdout:READ})),{stdout:'{"done":true}'}],()=>{services++;return {content:'fixture'}});
    assert.equal(r.stdout,'{"done":true}');assert.equal(r.stop,undefined);assert.equal(services,count);
    assert.equal(r.diagnostics?.providerTurns,count+1);assert.equal(r.diagnostics?.toolRequests,count);assert.equal(r.diagnostics?.toolServices,count);
  }
});
test('33rd requested tool stops before service with precise counts and phase',async()=>{
  const r=await session(Array.from({length:33},()=>({stdout:READ})));
  const d=stopped(r,'tool-call-limit',33,32);assert.equal(d.providerTurns,33);assert.equal(d.phase,'protocol');assert.ok(d.contextBytes>0);
});
test('single and accumulated context guards record completed tool services',async()=>{
  const single=await session([{}],()=> 'x'.repeat(66*1024));stopped(single,'tool-context-limit',1,1);
  const r=await session(Array.from({length:9},()=>({})),()=> 'x'.repeat(64*1024));
  const d=stopped(r,'tool-context-limit',8,8);assert.equal(d.phase,'context');assert.ok(d.contextBytes>512*1024);
});
test('invalid history, thrown tool, transport and deadlines are distinct without raw exception diagnostics',async()=>{
  const history=stopped(await session([{corrupt:true}]),'history-invalid',0,0);assert.equal(history.phase,'history');
  const tool=await session([{}],()=>{throw Error('arbitrary secret /untrusted/path Bearer stolen')});
  assert.equal(stopped(tool,'tool-failed',1,0).phase,'tool');assert.doesNotMatch(JSON.stringify(tool),/arbitrary|untrusted|stolen/);
  assert.equal(stopped(await session([{throws:true}]),'provider-transport-failed',0,0).phase,'provider');
  stopped(await session([{exit:null}]),'provider-transport-failed',0,0);
  const deadline=stopped(await session([{advance:900001}]),'role-deadline',0,0);assert.equal(deadline.remainingMs,0);assert.equal(deadline.elapsedMs,900001);
  stopped(await session([] ,undefined,'fixture',0),'role-deadline',0,0);
  stopped(await session([],undefined,'fixture',undefined,true),'cancelled',0,0);
});
test('input, answer bounds, restricted continuation and existing classifications remain failure closed',async()=>{
  stopped(await session([],undefined,'x'.repeat(512*1024+1)),'initial-input-limit',0,0);
  stopped(await session([{stdout:'x'.repeat(2*1024*1024+1)}]),'answer-limit',0,0);
  stopped(await session([{exit:null,failure:'answer-limit'}]),'answer-limit',0,0);
  stopped(await session([{}],undefined,'fixture',1000),'tool-failed',1,0);
  stopped(await session([{exit:1,stderr:'401 fixture-secret Bearer stolen'}]),'provider-auth-failed',0,0);
  const fail=await session([{exit:1},{exit:2}]);assert.equal(fail.retry?.code,'provider-failed');stopped(fail,'provider-failed',0,0);assert.equal(fail.stop?.diagnostics?.providerTurns,2);
  stopped(await session([{stdout:'prose'},{stdout:'prose'}]),'malformed-reply',0,0);
});
test('diagnostic projection rejects hostile counters and enums and strips arbitrary content',()=>{
  const d={phase:'tool',providerTurns:1,toolRequests:1,toolServices:0,initialBytes:1,answerBytes:2,contextBytes:0,elapsedMs:0,remainingMs:1};
  assert.deepEqual(stopDiagnostics({...d,transcript:'secret',path:'/private',error:'Bearer stolen'}),d);
  for(const n of [Infinity,NaN,-1,0.5,2**31,'123',null])assert.equal(stopDiagnostics({...d,providerTurns:n}),undefined);
  assert.equal(stopDiagnostics({...d,phase:'/untrusted'}),undefined);
});
