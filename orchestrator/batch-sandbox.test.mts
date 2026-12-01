// Implementer reply handling against a scripted fake Pi and the synthetic Docker checkout double: no provider, Docker or tracker calls.
import test, {type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { installBatchFixture } from './fixtures/batch-review.mts';
import { proposeImplementation } from './batch-sandbox.mts';

type Step = {stdout:string} | {exit:number;stderr:string};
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
if(step.exit){process.stderr.write(step.stderr);process.exit(step.exit)}
const prior=fs.readFileSync(file,'utf8').trim().split('\\n').length-1;
[{role:'user',content:prompt},{role:'assistant',content:[{type:'text',text:step.stdout}]}].forEach((message,i)=>{
  const id=prior+i+1;fs.appendFileSync(file,JSON.stringify({type:'message',id:String(id),parentId:id===1?null:String(id-1),message})+'\\n');
});
process.stdout.write(step.stdout);`);chmodSync(pi,0o700);
  const start=git('rev-parse','HEAD');
  return {git,start,run:()=>proposeImplementation(repo,IMAGE,start,'openai/fixture',()=>SECRET,'# Implement\nTicket'),
    prompts:()=>readFileSync(log,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s).prompt as string)};
}
const edit={stdout:JSON.stringify({tool:'edit',args:{edits:[{path:'docs/hello.md',content:'hello\n'}]}})};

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
  assert.match(error.message,/401 Invalid bearer token/);
  for(const secret of [SECRET,'sk-ant-oat01','abcdefghijklmnop','xxxxxxxxxx'])assert(!error.message.includes(secret),secret);
  assert(error.message.length<500);
});
