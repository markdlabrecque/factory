// Passive private batch history. Never reconciles runs, contacts providers or rewrites historical observations.
import { lstatSync, realpathSync, readSync, constants, openSync, closeSync, fstatSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { batchCommandStore, batchMemberLocation } from './batch.mts';
import { keyFor } from '../../board/admission.mts';
import { projectLayoutPaths } from '../../orchestrator/project-layout.mts';
import type { RunState } from '../../board/board.mts';
import type { Paths } from './paths.mts';

export function privateFile(file:string, limit=1<<20, privateRequired=true):string {
  for(let dir=dirname(file);;dir=dirname(dir)) {
    const s=lstatSync(dir);
    if(!s.isDirectory() || realpathSync(dir)!==dir)throw Error('Unsafe historical directory');
    if(dirname(dir)===dir)break;
  }
  const s=lstatSync(file);
  if(!s.isFile() || s.nlink!==1 || s.uid!==process.getuid?.() || s.mode&(privateRequired?0o077:0o022) || realpathSync(file)!==file)throw Error('Unsafe historical file');
  if(s.size>limit)throw Error('Execution evidence exceeds read bound');
  const fd=openSync(file,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try {
    const opened=fstatSync(fd);
    if(opened.dev!==s.dev || opened.ino!==s.ino || !opened.isFile() || opened.nlink!==1 || opened.size>limit)throw Error('Execution evidence changed during read');
    const raw=Buffer.alloc(opened.size+1);let n=0,count=0;
    while((count=readSync(fd,raw,n,raw.length-n,null))>0){n+=count;if(n>opened.size)throw Error('Execution evidence grew while reading');}
    const after=fstatSync(fd), named=lstatSync(file);
    if(n!==opened.size || after.size!==opened.size || after.mtimeMs!==opened.mtimeMs || after.ctimeMs!==opened.ctimeMs || named.ino!==opened.ino || named.dev!==opened.dev || realpathSync(file)!==file)throw Error('Execution evidence changed while reading');
    return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw.subarray(0,n));
  } finally {closeSync(fd);}
}
/** Read a batch-owned raw snapshot, or its still-current exact row. Never reconciles or chooses another execution. */
export function historicalRun(p:Paths,project:string,id:string,iid:number):RunState {
  const b=batchMemberLocation(p,project,id,iid), archive=join(b.dir,`member-${iid}`,'run.json');
  let raw:string;
  if(lstatSync(archive,{throwIfNoEntry:false})) {
    raw=privateFile(archive);
    const provenance=JSON.parse(privateFile(join(b.dir,`member-${iid}`,'provenance.json')));
    const digest=createHash('sha256').update(raw).digest('hex');
    if(provenance.version!==1 || provenance.predecessor!==id || provenance.iid!==iid || provenance.root!==b.root || provenance.repositoryId!==b.identity.repositoryId
      || provenance.project!==b.config.TRACKER.project || provenance.sourceSha!==b.identity.sourceSha || provenance.destinationRef!==b.identity.destinationRef || provenance.expectedHead!==b.identity.expectedHead
      || JSON.stringify(provenance.tracker)!==JSON.stringify({kind:b.config.TRACKER.kind,host:b.config.TRACKER.host??b.config.TRACKER.gitlabHost,project:b.config.TRACKER.project}) || provenance.digest!==digest || JSON.parse(raw).executionId!==provenance.execution)throw Error('Invalid archived execution provenance');
    const run=JSON.parse(raw), scoped=run.batchMember?.logVersion===1;
    if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(run.executionId??'') || run.iid!==String(iid) || run.project!==b.config.TRACKER.project
      || run.batchMember?.id!==id || run.batchMember.repositoryId!==b.identity.repositoryId || run.batchMember.logVersion!==undefined && !scoped)throw Error('Invalid archived log identity');
    const file=join(projectLayoutPaths(b.root).logs,scoped?`run-${iid}-${run.executionId}.log`:`run-${iid}.log`), log=provenance.log;
    if(!log)throw Error(`No archived execution log retained: ${file}`);
    if(Object.keys(log).sort().join()!=='attribution,digest,path' || log.path!==file || log.attribution!==(scoped?'execution-scoped':'legacy-ticket-scoped')
      || createHash('sha256').update(privateFile(file,16<<20,false)).digest('hex')!==log.digest)throw Error('Archived execution log/provenance mismatch');
  } else raw=privateFile(join(p.state,keyFor(String(iid),b.config.TRACKER.project)+'.json'));
  const run=JSON.parse(raw);
  if(run.iid!==String(iid) || run.project!==b.config.TRACKER.project || run.batchMember?.id!==id || run.batchMember.repositoryId!==b.identity.repositoryId)throw Error('Batch execution not current or archived; refusing another execution');
  return run;
}
export function terminalHandoff(p:Paths,project:string,id:string):any|undefined {
  const dir=batchCommandStore(p,project,id), file=join(dir,'handoff.json');
  if(!lstatSync(file,{throwIfNoEntry:false}))return undefined;
  const b=JSON.parse(privateFile(join(dir,'batch.json'))), h=JSON.parse(privateFile(file));
  if(b.phase!=='ready' || b.pending!==null || h.version!==b.version || h.baseRef!==b.baseRef || JSON.stringify(h.rerun)!==JSON.stringify(b.rerun) || h.id!==id || h.root!==b.root || h.status!=='handed-off' || h.repository!==b.repository || h.repositoryId!==b.repositoryId
    || h.destinationRef!==b.destinationRef || h.sourceSha!==b.sourceSha || h.expectedHead!==b.expectedHead || h.observedHead!==b.expectedHead
    || JSON.stringify(h.members)!==JSON.stringify(b.members) || !Array.isArray(h.outcomes) || h.outcomes.length!==b.members.length
    || new Set(h.outcomes.map((o:any)=>o.iid)).size!==b.members.length || h.outcomes.some((o:any)=>!b.members.includes(o.iid) || !['merged','stopped','held'].includes(o.status)))throw Error('Invalid historical batch handoff');
  return h;
}
