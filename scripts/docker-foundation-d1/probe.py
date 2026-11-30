#!/usr/bin/env python3
"""Opt-in, credential-free Linux Docker D1 proof; not a Factory runtime/lifecycle implementation.

Exact-owned resources only. Commands/output/custody are private, bounded and retained outside
source. No builds, pulls, model calls, auth probes, host mounts or arbitrary image defaults.
"""
import argparse, datetime, hashlib, io, json, os, pathlib, selectors, signal, subprocess, tarfile, tempfile, time, uuid
os.umask(0o077)
parser=argparse.ArgumentParser()
parser.add_argument('--image',required=True)
parser.add_argument('--phase',choices=['capabilities','storage'],required=True)
args=parser.parse_args()
if len(args.image)!=71 or not args.image.startswith('sha256:') or any(c not in '0123456789abcdef' for c in args.image[7:]):
    parser.error('An immutable local image ID is required')
root=pathlib.Path(tempfile.mkdtemp(prefix='factory-d1-proof-'))
binding=uuid.uuid4().hex
state={'schema':'factory-d1-opt-in-proof-v1','phase':args.phase,'image':args.image,'binding':binding,
       'started':datetime.datetime.now(datetime.timezone.utc).isoformat(),'resources':[],'outcome':'NOT RUN','cleanup':'UNKNOWN'}
def save():
    # This probe durably records its own intent/IDs; it is not the production D2 reconciler.
    temporary=root/'custody.json.pending'
    with temporary.open('w') as f:
        f.write(json.dumps(state,indent=2)+'\n');f.flush();os.fsync(f.fileno())
    os.replace(temporary,root/'custody.json')
    directory=os.open(root,os.O_RDONLY|os.O_DIRECTORY)
    try:os.fsync(directory)
    finally:os.close(directory)
def run(argv,check=True,timeout=30,limit=4*1024*1024,binary=False):
    p=subprocess.Popen(argv,stdout=subprocess.PIPE,stderr=subprocess.PIPE,start_new_session=True)
    selector=selectors.DefaultSelector()
    selector.register(p.stdout,selectors.EVENT_READ,'out');selector.register(p.stderr,selectors.EVENT_READ,'err')
    bufs={'out':bytearray(),'err':bytearray()};deadline=time.monotonic()+timeout;failure=None
    try:
        while selector.get_map():
            if time.monotonic()>=deadline: raise TimeoutError('Host command deadline')
            for key,_ in selector.select(min(0.1,max(0,deadline-time.monotonic()))):
                data=os.read(key.fd,65536)
                if not data: selector.unregister(key.fileobj);continue
                if sum(map(len,bufs.values()))+len(data)>limit:raise ValueError('Host command output limit exceeded; required evidence rejected')
                bufs[key.data].extend(data)
        p.wait(timeout=max(0.01,deadline-time.monotonic()))
    except Exception as e:
        failure=str(e);os.killpg(p.pid,signal.SIGKILL);p.wait()
    finally: selector.close()
    row={'argv':argv,'exit':p.returncode,'stdoutBytes':len(bufs['out']),'stderr':bufs['err'].decode(errors='replace'),'failure':failure}
    if not binary:row['stdout']=bufs['out'].decode(errors='replace')
    with (root/'commands.jsonl').open('a') as f:f.write(json.dumps(row)+'\n')
    if failure or (check and p.returncode): raise RuntimeError(json.dumps(row))
    return bytes(bufs['out']) if binary else row

def inspect(kind,identity):
    r=run(['docker',kind,'inspect',identity]);return json.loads(r['stdout'])[0]
def owned(resource):
    x=inspect(resource['kind'],resource['id'])
    if resource['kind']=='container':
        if x['Id']!=resource['id'] or x['Image']!=args.image:raise ValueError('Exact container/image mismatch')
        if x['Config']['Labels']!=resource['labels'] or x['Config']['Cmd']!=resource['command']:raise ValueError('Private command/owner binding mismatch')
        if x['Name']!='/'+resource['name'] or x['Created']!=resource['created']:raise ValueError('Container creation binding mismatch')
    else:
        if {k:x[k] for k in ['Name','Driver','Options','Labels','CreatedAt','Mountpoint']}!=resource['observation']:raise ValueError('Exact storage creation binding mismatch')
    return x

def create(role,command,cpu,memory,pids,mounts=(),workspace_bytes=None):
    name='factory-d1-'+binding+'-'+role
    labels={**state['imageLabels'],'factory.d1.probe':binding,'factory.d1.role':role,'factory.d1.image':args.image}
    argv=['docker','create','--pull=never','--name',name,'--network=none','--read-only','--cap-drop=ALL',
          '--security-opt=no-new-privileges','--ipc=private','--cgroupns=private','--user=1000:1000','--cpus='+str(cpu),'--memory='+str(memory),
          '--memory-swap='+str(memory),'--pids-limit='+str(pids),'--shm-size=1048576','--ulimit','msgqueue=0:0','--ulimit','nofile=1024:1024',
          '--no-healthcheck','--log-driver=none','--restart=no','--stop-timeout=1','--workdir=/workspace','--entrypoint=/usr/bin/env']
    for k,v in labels.items():argv+=['--label',k+'='+v]
    for mount in mounts:argv+=['--mount',mount]
    argv+=['--tmpfs','/dev/shm:size=1048576,nr_inodes=256,mode=1777,nodev,nosuid,noexec']
    if workspace_bytes is not None:
        argv+=['--tmpfs',f'/workspace:rw,size={workspace_bytes},nr_inodes=131072,uid=1000,gid=1000,mode=0700,nodev,nosuid']
    if not role.endswith('holder'):
        for target,size,inodes in [('session',67108864,4096),('tmp',67108864,4096),('artifacts',16777216,1024),('credentials',1048576,64)]:
            argv+=['--tmpfs',f'/{target}:size={size},nr_inodes={inodes},uid=1000,gid=1000,mode=0700,nodev,nosuid'+(',ro' if target=='credentials' else '')]
    env=['-i','PATH=/usr/local/bin:/usr/bin:/bin','HOME=/session/home','TMPDIR=/tmp','PI_CODING_AGENT_DIR=/session/pi',
         'PI_OFFLINE=1','CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1','DISABLE_AUTOUPDATER=1']
    cmd=env+command
    state['pending']={'kind':'container','name':name,'labels':labels,'command':cmd};save()
    cid=run(argv+[args.image]+cmd)['stdout'].strip()
    resource={'kind':'container','id':cid,'name':name,'labels':labels,'command':cmd,'disposition':'created'}
    state['resources'].append(resource);state.pop('pending');save()
    x=inspect('container',cid);resource['created']=x['Created'];save();owned(resource)
    h=x['HostConfig']
    assert h['ReadonlyRootfs'] and h['NetworkMode']=='none' and not h['Privileged'] and h['LogConfig']['Type']=='none'
    assert x['Config']['User']=='1000:1000' and x['Config']['Entrypoint']==['/usr/bin/env']
    assert h['Memory']==memory and h['MemorySwap']==memory and h['PidsLimit']==pids and h['NanoCpus']==int(cpu*1e9)
    assert not h['Binds'] and all(m['Type']=='volume' for m in x['Mounts'])
    assert h['CapDrop']==['ALL'] and not h['CapAdd'] and 'no-new-privileges' in h['SecurityOpt']
    assert not h['PidMode'] and h['IpcMode']=='private' and h['CgroupnsMode']=='private'
    state.setdefault('effectiveSettings',{})[role]={k:h[k] for k in ['Memory','MemorySwap','NanoCpus','PidsLimit','ReadonlyRootfs','NetworkMode','Tmpfs','ShmSize','Ulimits','CapDrop','SecurityOpt','LogConfig','PidMode','IpcMode','CgroupnsMode']}
    state['effectiveSettings'][role]['mounts']=x['Mounts'];save()
    return resource

save();print(str(root),flush=True)
try:
    image=inspect('image',args.image)
    assert image['Id']==args.image and image['Os']=='linux' and image['Architecture']=='amd64'
    assert not image['Config'].get('Volumes'), 'Image-declared anonymous volumes are forbidden'
    state['imageLabels']=image['Config'].get('Labels') or {};save()
    if args.phase=='capabilities':
        container=create('capabilities',['/bin/sh','-c','pi --version && exec node /opt/factory-proof/runtime/capabilities.mjs'],2,4*1024**3,256,workspace_bytes=4*1024**3)
        result=run(['docker','start','-a',container['id']],timeout=120)
        x=owned(container);state['exitState']=x['State'];state['capabilitiesStdout']=result['stdout'];state['capabilitiesStderr']=result['stderr'];save()
        assert x['State']['Status']=='exited' and x['State']['ExitCode']==0 and not x['State']['OOMKilled'] and x['State']['Pid']==0
        state['outcome']='PASS: offline capability subgate only; storage/default feasibility is separate'
    else:
        quota_code=(pathlib.Path(__file__).with_name('storage-quota.mjs')).read_text()
        session_code=(pathlib.Path(__file__).with_name('storage-session.mjs')).read_text()
        state['assets']={'quotaSha256':hashlib.sha256(quota_code.encode()).hexdigest(),'sessionSha256':hashlib.sha256(session_code.encode()).hexdigest()}
        state['profiles']=[];save()
        for profile,workspace,cpu,memory,wall in [('agent',4*1024**3,2,4*1024**3,900),('test',2*1024**3,1,2*1024**3,840)]:
            first=len(state['resources'])
            name='factory-d1-'+binding+'-'+profile+'-workspace'
            options={'type':'tmpfs','device':'tmpfs','o':f'size={workspace},nr_inodes={workspace//32768},uid=1000,gid=1000,mode=0700,nodev,nosuid'}
            labels={'factory.d1.probe':binding,'factory.d1.profile':profile,'factory.d1.image':args.image}
            state['pending']={'kind':'volume','name':name,'options':options,'labels':labels};save()
            argv=['docker','volume','create','--driver=local']
            for k,v in options.items():argv+=['--opt',k+'='+v]
            for k,v in labels.items():argv+=['--label',k+'='+v]
            vid=run(argv+[name])['stdout'].strip()
            volume={'kind':'volume','id':vid,'disposition':'created'}
            state['resources'].append(volume);state.pop('pending');save()
            observation=inspect('volume',vid)
            volume['observation']={k:observation[k] for k in ['Name','Driver','Options','Labels','CreatedAt','Mountpoint']};save()
            assert observation['Name']==name and observation['Options']==options and observation['Labels']==labels
            owned(volume)
            mount='type=volume,source='+vid+',target=/workspace,volume-nocopy'
            holder=create(profile+'-holder',['/bin/sleep',str(wall)],0.05,64*1024**2,8,mounts=[mount+',readonly'])
            # Holder creation is a distinct role label, but must receive no role scratch mounts.
            assert not owned(holder)['Mounts'][0]['RW']
            run(['docker','start',holder['id']])
            quota=create(profile+'-quota',['node','--input-type=module','-e',quota_code,str(workspace)],cpu-0.05,8*1024**3-64*1024**2,248,mounts=[mount])
            quota_result=run(['docker','start','-a',quota['id']],timeout=180)
            qstate=owned(quota)['State']
            assert qstate['Status']=='exited' and qstate['ExitCode']==0 and not qstate['OOMKilled'] and qstate['Pid']==0
            qjson=json.loads(quota_result['stdout'])
            writer=create(profile+'-session',['/usr/bin/timeout','--signal=KILL',str(wall),'node','--input-type=module','-e',session_code],cpu-0.05,memory-64*1024**2,248,mounts=[mount])
            run(['docker','start',writer['id']])
            barrier="const fs=require('node:fs');let tries=0;const t=setInterval(()=>{if(fs.existsSync('/artifacts/probe-error.json')){clearInterval(t);console.log(fs.readFileSync('/artifacts/probe-error.json','utf8'));process.exitCode=1;}else if(fs.existsSync('/artifacts/ready.json')){clearInterval(t);console.log(fs.readFileSync('/artifacts/ready.json','utf8'));}else if(++tries>=1000){clearInterval(t);process.exitCode=2}},10)"
            ready=run(['docker','exec',writer['id'],'/usr/bin/env','-i','PATH=/usr/local/bin:/usr/bin:/bin','node','-e',barrier],timeout=30)
            before=run(['docker','top',writer['id'],'-eo','pid,ppid,comm'])
            assert len(before['stdout'].strip().splitlines())>=4, 'Expected parent, wrapper and real descendant'
            run(['docker','stop','--timeout=1',writer['id']],timeout=15)
            stopped=owned(writer)['State']
            assert stopped['Status']=='exited' and not stopped['Running'] and stopped['Pid']==0
            after=run(['docker','top',writer['id'],'-eo','pid,ppid,comm'],check=False)
            assert after['exit']!=0 and 'not running' in after['stderr']
            holder_before=run(['docker','top',holder['id'],'-eo','pid,ppid,comm'])['stdout']
            archive=run(['docker','cp',holder['id']+':/workspace/.','-'],binary=True,limit=16*1024**2)
            files={}
            with tarfile.open(fileobj=io.BytesIO(archive),mode='r:') as tf:
                for member in tf:
                    path=member.name.removeprefix('./')
                    if member.isdir():
                        assert path in ['', '.'];continue
                    assert member.isfile() and member.mode in [0o644,0o755] and member.size<=1024
                    assert path in ['native.txt','generated.txt','heartbeat.txt'] and path not in files
                    files[path]=tf.extractfile(member).read().decode()
            assert files=={'native.txt':'D1 edited tool\n','generated.txt':'D1 generated\n','heartbeat.txt':'retained heartbeat\n'}
            denied=run(['docker','exec',holder['id'],'/usr/bin/env','-i','PATH=/usr/local/bin:/usr/bin:/bin','/bin/sh','-c','printf bad > /workspace/native.txt'],check=False)
            assert denied['exit']!=0 and 'Read-only file system' in denied['stderr']
            holder_after=run(['docker','top',holder['id'],'-eo','pid,ppid,comm'])['stdout']
            assert holder_before==holder_after, 'No project/agent exporter may be started'
            (root/(profile+'-workspace.tar')).write_bytes(archive)
            item={'profile':profile,'workspaceBytes':workspace,'defaultCpuAggregate':cpu,'defaultMemoryAggregate':memory,'defaultPidsAggregate':256,
                  'holder':holder['id'],'quota':qjson,'quotaExit':qstate,'defaultSession':json.loads(ready['stdout']),
                  'beforeStopTop':before['stdout'],'stoppedState':stopped,'afterStopTop':after,'archiveBytes':len(archive),
                  'archiveSha256':hashlib.sha256(archive).hexdigest(),'candidateFiles':files,'holderWriteRefusal':denied,
                  'holderTopUnchanged':holder_before,'helperAssessment':'Data-only private storage anchor; one sleep process, no listener, project service, role agent or exporter. Budget is subtracted from the one session, not added unaccounted.'}
            state['profiles'].append(item);save()
            # Free each completed profile before starting another: no cross-role workspace or resource reuse.
            for resource in reversed(state['resources'][first:]):
                owned(resource)
                run(['docker',resource['kind'],'rm']+(['--force'] if resource['kind']=='container' else [])+[resource['id']])
                absent=run(['docker',resource['kind'],'inspect',resource['id']],check=False)
                assert absent['exit']!=0 and absent['stdout'].strip()=='[]' and 'no such' in absent['stderr'].lower()
                resource['disposition']='exact absence confirmed';save()
        state['outcome']='PASS: bounded retained storage, default offline tool/provider overhead and stop-before-trusted-extraction; not full engine/live provider readiness'
except Exception as e:
    state['outcome']='BLOCKED';state['error']=str(e)
finally:
    save();uncertain=bool(state.get('pending'))
    for resource in reversed(state['resources']):
        if resource['disposition']=='exact absence confirmed': continue
        try:
            owned(resource)
            run(['docker',resource['kind'],'rm']+(['--force'] if resource['kind']=='container' else [])+[resource['id']])
            absent=run(['docker',resource['kind'],'inspect',resource['id']],check=False)
            assert absent['exit']!=0 and absent['stdout'].strip()=='[]' and 'no such' in absent['stderr'].lower(), 'Exact absence not established'
            resource['disposition']='exact absence confirmed'
        except Exception as e:resource['disposition']='UNKNOWN; custody retained: '+str(e);uncertain=True
        save()
    state['cleanup']='UNKNOWN; custody retained' if uncertain else 'CONFIRMED exact owned resources absent'
    state['finished']=datetime.datetime.now(datetime.timezone.utc).isoformat();save()
print(json.dumps(state,indent=2))
if state['outcome']=='BLOCKED' or state['cleanup'].startswith('UNKNOWN'):raise SystemExit(1)
