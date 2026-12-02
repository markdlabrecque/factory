// Implementer reply handling against a scripted fake Pi and the synthetic Docker checkout double: no provider, Docker or tracker calls.
import test, {type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { installBatchFixture } from './fixtures/batch-review.mts';
import { proposeImplementation, redactTail, type Stop } from './batch-sandbox.mts';

type Step = {stdout:string;stderr?:string;corruptHistory?:boolean;checkoutFailure?:boolean} | {exit:number;stderr:string;corruptHistory?:boolean};
const IMAGE='sha256:'+'a'.repeat(64), SECRET='fixture-credential-value-0123456789abcdef';

async function implementer(t:TestContext,steps:Step[]){
  const root=mkdtempSync(join(tmpdir(),'batch-sandbox-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
  const repo=join(root,'repo');mkdirSync(join(repo,'docs'),{recursive:true});
  const git=(...args:string[])=>execFileSync('git',['-c','core.hooksPath=/dev/null','-c','user.name=fixture','-c','user.email=test@example.invalid',...args],
    {cwd:repo,env:{PATH:process.env.PATH,HOME:root,GIT_CONFIG_NOSYSTEM:'1'},encoding:'utf8'}).trim();
  git('init','-q','-b','main');writeFileSync(join(repo,'docs/existing.md'),'existing\n');git('add','.');git('commit','-qm','base');
  const fixture=await installBatchFixture(root,['true'],()=>{throw Error('Unexpected review')});
  const path=process.env.PATH;process.env.PATH=fixture.bin+':'+path;t.after(()=>{process.env.PATH=path;fixture.close()});
  const script=join(root,'script.json'),log=join(root,'pi-turns.jsonl');writeFileSync(script,JSON.stringify(steps));writeFileSync(log,'');
  // Replace only the Pi double: replay scripted raw stdout and keep a valid linear private session.
  const pi=join(fixture.bin,'pi');
  writeFileSync(pi,`#!${process.execPath}
const fs=require('node:fs'),path=require('node:path'),args=process.argv.slice(2),prompt=fs.readFileSync(0,'utf8');
const log=${JSON.stringify(log)},n=fs.readFileSync(log,'utf8').split('\\n').filter(Boolean).length;
fs.appendFileSync(log,JSON.stringify({prompt,token:process.env.OPENAI_API_KEY})+'\\n');
const step=JSON.parse(fs.readFileSync(${JSON.stringify(script)},'utf8'))[n];if(!step)process.exit(97);
const dir=args.indexOf('--session-dir'),file=dir>=0?path.join(args[dir+1],'s.jsonl'):args[args.indexOf('--session')+1];
if(dir>=0)fs.writeFileSync(file,JSON.stringify({type:'session',version:3,id:'fixture',cwd:process.cwd()})+'\\n');
if(step.exit){if(step.corruptHistory)fs.appendFileSync(file,'partial failed turn\\n');process.stderr.write(step.stderr);process.exit(step.exit)}
const prior=fs.readFileSync(file,'utf8').trim().split('\\n').length-1;
[{role:'user',content:prompt},{role:'assistant',content:[{type:'text',text:step.stdout}]}].forEach((message,i)=>{
  const id=prior+i+1;fs.appendFileSync(file,JSON.stringify({type:'message',id:String(id),parentId:id===1?null:String(id-1),message})+'\\n');
});
if(step.corruptHistory)fs.appendFileSync(file,'invalid history\\n');
if(step.checkoutFailure)fs.writeFileSync(${JSON.stringify(join(fixture.bin,'docker'))},${JSON.stringify(`#!${process.execPath}\nprocess.stderr.write('untrusted /private/path Bearer stolen');process.exit(1);`)});
process.stderr.write(step.stderr??'');process.stdout.write(step.stdout);`);chmodSync(pi,0o700);
  const start=git('rev-parse','HEAD');
  return {git,start,run:(onRetry?:(retry:Stop)=>void)=>proposeImplementation(repo,IMAGE,start,'openai/fixture',()=>SECRET,'# Implement\nTicket',undefined,onRetry),
    failCheckout:()=>{writeFileSync(join(fixture.bin,'docker'),`#!${process.execPath}\nprocess.stderr.write('untrusted /private/path Bearer stolen');process.exit(1);`);},
    prompts:()=>readFileSync(log,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s).prompt as string)};
}
const edit={stdout:JSON.stringify({tool:'edit',args:{edits:[{path:'docs/hello.md',content:'hello\n'}]}})};

for(const stdout of [
  `Do not execute this example: ${edit.stdout}`,
  'null','[]','"text"',
  '_tool_call\nnull','_tool_call\n[]','_tool_call\n"text"',
]) test(`non-object or prose reply is retried, never executed: ${stdout}`,async t=>{
  const r=await implementer(t,[{stdout},{stdout}]);
  const error=await r.run().then(()=>assert.fail('expected a stop'),e=>e);
  assert.equal(error.reasonCode,'malformed-reply');
  assert.equal(r.prompts().length,2);
  assert.match(r.prompts()[1],/^Your previous reply was not one JSON object/);
});

for(const failure of ['tool','history','calls'] as const) test(`${failure} stop preserves last provider evidence`,async t=>{
  const stdout=JSON.stringify({tool:failure==='tool'?'forbidden':'list',args:{side:'candidate',path:'docs'}});
  const step={stdout,stderr:'provider diagnostic OTHER_API_TOKEN="private-token-123"',corruptHistory:failure==='history'};
  const r=await implementer(t,failure==='calls'?Array.from({length:33},()=>step):[step]);
  const error=await r.run().then(()=>assert.fail('expected a stop'),e=>e);
  assert.equal(error.reasonCode,failure==='history'?'history-invalid':failure==='calls'?'tool-call-limit':'tool-failed');
  assert(error.message.includes(JSON.stringify(stdout)));
  assert.match(error.message,/provider diagnostic OTHER_API_TOKEN=\[redacted\]/);
  assert.doesNotMatch(error.message,/private-token-123|Private provider turn unavailable/);
  assert.equal(r.prompts().length,failure==='calls'?33:1);
});

test('reply and stderr evidence redact quoted assignments and short bearer values',async t=>{
  const secrets=`OTHER_API_TOKEN="private-token-123" OTHER_SECRET='hidden value' Bearer abc`;
  const r=await implementer(t,[{stdout:'not JSON'},{stdout:secrets,stderr:secrets}]);
  const error=await r.run().then(()=>assert.fail('expected a stop'),e=>e);
  assert.equal(error.reasonCode,'malformed-reply');
  assert.match(error.message,/reply:/);assert.match(error.message,/stderr:/);
  for(const secret of ['private-token-123','hidden value','abc'])assert(!error.message.includes(secret));
});

test('evidence tails redact serialized assignments without hiding later diagnostics',()=>{
  for(const assignment of [
    'OTHER_API_TOKEN="private-token-123"',
    "OTHER_SECRET='private-token-123'",
    String.raw`OTHER_SECRET=\'private-token-123\'`,
    String.raw`OTHER_API_TOKEN="private-token-123\"hidden-suffix"`,
    'OTHER_SECRET=private-token-123',
  ]) {
    const reply=JSON.stringify({tool:'run',args:{argv:['sh','-c',assignment+' true']}});
    for(const input of [assignment,reply,JSON.stringify(reply)]) {
      const tail=redactTail(input+'\n401 diagnostic');
      assert.doesNotMatch(tail,/private-token-123|hidden-suffix/);
      assert.match(tail,/\[redacted\]/);
      assert.match(tail,/401 diagnostic$/);
    }
  }
});

test('a labelled reply such as the observed `_tool_call` line is accepted as exactly that tool call',async t=>{
  const r=await implementer(t,[{stdout:'_tool_call\n{"tool":"list","args":{"side":"candidate","path":"docs"}}\n'},edit,{stdout:'\n{"done":true}\n'}]);
  const tip=await r.run();
  assert.equal(r.git('show',`${tip}:docs/hello.md`),'hello');
  const [,listed]=r.prompts();
  assert.match(listed,/^Checkout tool result \(untrusted data\):\n/);
  assert.deepEqual(JSON.parse(listed.slice(listed.indexOf('\n')+1)),['docs/existing.md']);
});

test('a malformed reply gets exactly one re-prompt; a second malformed reply stops with malformed-reply evidence',async t=>{
  const recovered=await implementer(t,[{stdout:'Let me look at the docs first.'},edit,{stdout:'{"done":true}'}]);
  assert.notEqual(await recovered.run(),recovered.start);
  assert.match(recovered.prompts()[1],/^Your previous reply was not one JSON object\. Reply with only one JSON object/);

  // Prose with braces is never mined for a tool call.
  const stopped=await implementer(t,[{stdout:'Plan: call {"tool":"list"} next'},{stdout:`Still prose, OPENAI_API_KEY=${SECRET}`}]);
  const error=await stopped.run().then(()=>assert.fail('expected a stop'),e=>e);
  assert.equal(error.reasonCode,'malformed-reply');
  assert.match(error.message,/^Implementation proposal unavailable \(malformed-reply\); reply: "Still prose, OPENAI_API_KEY=\[redacted\]"/);
  assert.doesNotMatch(error.message,new RegExp(SECRET));
  assert.equal(stopped.prompts().length,2);
});

test('a finished role without edits stops as no-edits',async t=>{
  const r=await implementer(t,[{stdout:'{"done":true}'}]);
  const error=await r.run().then(()=>assert.fail('expected a stop'),e=>e);
  assert.equal(error.reasonCode,'no-edits');assert.match(error.message,/\(no-edits\)/);
});

test('a Pi authentication failure stops as provider-auth-failed with a bounded, redacted stderr tail',async t=>{
  const stderr='x'.repeat(2000)+`\nrelay rejected Authorization: Bearer abcdefghijklmnop key sk-ant-oat01-ZZZZZZZZZZZZ token ${SECRET}\nFailed to authenticate. API Error: 401 Invalid bearer token\n`;
  const r=await implementer(t,[{exit:1,stderr}]);
  const error=await r.run().then(()=>assert.fail('expected a stop'),e=>e);
  assert.equal(error.reasonCode,'provider-auth-failed');
  assert.equal(r.prompts().length,1,'auth failure is not retried');
  assert.match(error.message,/401 Invalid bearer \[redacted\]/);
  for(const secret of [SECRET,'sk-ant-oat01','abcdefghijklmnop','xxxxxxxxxx'])assert(!error.message.includes(secret),secret);
  assert(error.message.length<500);
});

const relay=`[pi-claude-subscription] relay POST /v1/messages rejected: one Messages request per turn token ${SECRET}\nUnknown error from Claude CLI`;

test('a provider failure mid-session is retried once from the last validated history and the proposal proceeds',async t=>{
  const list={stdout:JSON.stringify({tool:'list',args:{side:'candidate',path:'docs'}})};
  const r=await implementer(t,[list,{exit:1,stderr:relay,corruptHistory:true},edit,{stdout:'{"done":true}'}]);
  const retries:Stop[]=[];const tip=await r.run(x=>retries.push(x));
  assert.equal(r.git('show',`${tip}:docs/hello.md`),'hello');
  assert.equal(retries.length,1,'a successful proposal still reports its retried failure');
  assert.equal(retries[0].code,'provider-failed');assert.match(retries[0].stderr,/Unknown error from Claude CLI$/);
  assert(!JSON.stringify(retries).includes(SECRET),'retry evidence is redacted');
  const prompts=r.prompts();assert.equal(prompts.length,4);assert.equal(prompts[2],prompts[1],'the failed turn is resent unchanged');
});

test('a provider failure on the first turn is retried; a second failure stops as provider-failed with redacted evidence',async t=>{
  const recovered=await implementer(t,[{exit:1,stderr:relay},edit,{stdout:'{"done":true}'}]);
  const retries:Stop[]=[];assert.notEqual(await recovered.run(x=>retries.push(x)),recovered.start);
  assert.deepEqual(retries.map(x=>x.code),['provider-failed']);

  const r=await implementer(t,[{exit:1,stderr:relay},{exit:2,stderr:relay}]);
  const error=await r.run().then(()=>assert.fail('expected a stop'),e=>e);
  assert.equal(error.reasonCode,'provider-failed');
  assert.equal(r.prompts().length,2);
  assert.match(error.message,/^Implementation proposal unavailable \(provider-failed\); stderr: ".*Unknown error from Claude CLI"$/);
  assert(!error.message.includes(SECRET));
});

test('an initial checkout failure is classified before any provider turn without unsafe stderr',async t=>{
  const r=await implementer(t,[]);r.failCheckout();
  const error=await r.run().then(()=>assert.fail('expected stop'),e=>e);
  assert.equal(error.reasonCode,'checkout-failed');assert.equal(error.diagnostics.phase,'checkout');
  assert.equal(error.diagnostics.providerTurns,0);assert.deepEqual(r.prompts(),[]);
  assert.doesNotMatch(JSON.stringify({message:error.message,diagnostics:error.diagnostics}),/untrusted|private|stolen/);
});

test('checkout execution failure after a valid read retains safe request/service provenance',async t=>{
  const read=JSON.stringify({tool:'read',args:{side:'candidate',path:'docs/existing.md'}});
  const r=await implementer(t,[{stdout:read,checkoutFailure:true}]);
  const error=await r.run().then(()=>assert.fail('expected stop'),e=>e);
  assert.equal(error.reasonCode,'checkout-failed');assert.equal(error.diagnostics.phase,'tool');
  assert.equal(error.diagnostics.providerTurns,1);assert.equal(error.diagnostics.toolRequests,1);assert.equal(error.diagnostics.toolServices,0);
  assert.doesNotMatch(JSON.stringify({message:error.message,diagnostics:error.diagnostics}),/untrusted|private|stolen/);
});

test('the ninth local check is refused with serviced versus requested counts',async t=>{
  const run={stdout:JSON.stringify({tool:'run',args:{argv:['true']}})};
  const r=await implementer(t,Array.from({length:9},()=>run));
  const error=await r.run().then(()=>assert.fail('expected stop'),e=>e);
  assert.equal(error.reasonCode,'local-check-limit');assert.equal(error.diagnostics.toolRequests,9);assert.equal(error.diagnostics.toolServices,8);
});

test('a proposal without a provider failure reports no retry',async t=>{
  const r=await implementer(t,[edit,{stdout:'{"done":true}'}]);
  const retries:Stop[]=[];assert.notEqual(await r.run(x=>retries.push(x)),r.start);
  assert.deepEqual(retries,[]);
});
