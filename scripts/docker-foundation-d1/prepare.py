#!/usr/bin/env python3
"""Operator-only frozen public proof-image staging/verification. Never called by Factory execution."""
import argparse, base64, hashlib, json, os, pathlib, shutil, stat, subprocess, tarfile, urllib.parse, urllib.request
os.umask(0o077)
SOURCE = pathlib.Path(__file__).resolve().parent
INPUTS = SOURCE / 'image'
LIMIT = 3 * 1024**3

def sha(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()

def manifest():
    m=json.loads((INPUTS/'artifacts-manifest.json').read_text())
    assert sha(INPUTS/'package-lock.json')==m['lockSha256'], 'Frozen lock mismatch'
    frozen_tree=json.loads((INPUTS/'installed-tree.json').read_text())
    assert hashlib.sha256(json.dumps(frozen_tree,separators=(',',':')).encode()).hexdigest()==m['installedTree']['sha256'], 'Frozen installed-file inventory mismatch'
    lock=json.loads((INPUTS/'package-lock.json').read_text())['packages']
    rows={p['packagePath']:p for p in m['packages']}
    assert set(rows)==set(lock)-{''}, 'Incomplete frozen transitive closure'
    assert len(rows)==len(m['packages'])
    for name,row in rows.items():
        assert (row['version'],row['url'],row['integrity'])==(lock[name]['version'],lock[name]['resolved'],lock[name]['integrity'])
    assert sum(r['bytes'] for r in rows.values())==m['archiveBytes']
    return m

def artifacts(m):return m['packages']+m.get('nativeTools',[])

def artifact_path(root,row):
    rel=pathlib.PurePosixPath(row['artifact'])
    assert not rel.is_absolute() and '..' not in rel.parts and len(rel.parts)<=2
    assert rel.parts[0]=='artifacts' or len(rel.parts)==1
    return root.joinpath(*rel.parts)

def verify_artifact(path,row):
    assert path.is_file() and not path.is_symlink() and path.stat().st_size==row['bytes'] and sha(path)==row['sha256'], 'Public artifact hash/size mismatch'
    if 'integrity' in row:
        parts=row['integrity'].split(); good=False
        for part in parts:
            algorithm,expected=part.split('-',1)
            assert algorithm in ['sha512','sha256','sha1']
            h=hashlib.new(algorithm)
            with path.open('rb') as f:
                for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
            good|=base64.b64encode(h.digest()).decode()==expected
        assert good, 'Npm SRI mismatch'
    count=0;expanded=0
    with tarfile.open(path,mode='r|gz') as tf:
        for entry in tf:
            count+=1;expanded+=entry.size
            assert count<=50000 and expanded<=1024**3, 'Package expansion bound'
            rel=pathlib.PurePosixPath(entry.name)
            assert not rel.is_absolute() and '..' not in rel.parts and (entry.isfile() or entry.isdir() or entry.issym()), 'Unsafe public archive entry'
            if entry.issym():
                link=pathlib.PurePosixPath(entry.linkname)
                assert not link.is_absolute() and '..' not in link.parts, 'Unsafe archive link'
    return expanded

def tree_identity(root):
    rows=[];files=0;links=0;size=0
    for path in sorted((root/'node_modules').rglob('*')):
        rel=path.relative_to(root).as_posix();s=path.lstat()
        if stat.S_ISLNK(s.st_mode):
            assert path.resolve().is_relative_to(root/'node_modules'), 'Installed link escape'
            rows.append([rel,'symlink',os.readlink(path)]);links+=1
        elif stat.S_ISREG(s.st_mode):
            rows.append([rel,'file',stat.S_IMODE(s.st_mode),sha(path)]);files+=1;size+=s.st_size
        else:assert stat.S_ISDIR(s.st_mode), 'Unsupported installed entry'
    encoded=json.dumps(rows,separators=(',',':')).encode()
    return {'sha256':hashlib.sha256(encoded).hexdigest(),'files':files,'symlinks':links,'bytes':size}

def usage(root):
    total=sum(p.lstat().st_size for p in root.rglob('*') if p.is_file() and not p.is_symlink())
    assert total<=LIMIT, 'Owned scratch exceeds 3 GiB staging cap'
    return total

class ReleaseRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,request,fp,code,msg,headers,url):
        u=urllib.parse.urlsplit(url)
        assert u.scheme=='https' and u.hostname in ['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com'], 'Unexpected public artifact redirect'
        return super().redirect_request(request,fp,code,msg,headers,url)

def acquire(root,row,m):
    url=m['extensionSource']['url'] if row['url'].startswith('file:') else row['url']
    assert url.startswith('https://registry.npmjs.org/') or url==m['extensionSource']['url'] or url in [t['url'] for t in m.get('nativeTools',[])], 'Not a frozen public source'
    target=artifact_path(root,row);target.parent.mkdir(exist_ok=True)
    opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),ReleaseRedirect())
    with opener.open(urllib.request.Request(url,headers={'User-Agent':'factory-d1-frozen-image'}),timeout=30) as response, target.open('xb') as out:
        remaining=row['bytes']
        while remaining:
            chunk=response.read(min(1024*1024,remaining))
            assert chunk, 'Short public artifact'
            out.write(chunk);remaining-=len(chunk)
        assert not response.read(1), 'Oversized public artifact'
    verify_artifact(target,row);usage(root)

def native_context(root,m):
    for row in m.get('nativeTools',[]):
        dest=root/'build'/'native'/row['name'];dest.mkdir(parents=True)
        prefix=pathlib.PurePosixPath(row['artifact']).name.removesuffix('.tar.gz')
        seen=set()
        with tarfile.open(artifact_path(root,row),'r:gz') as tf:
            for entry in tf:
                parts=pathlib.PurePosixPath(entry.name).parts
                assert parts[0]==prefix and '..' not in parts and not entry.issym() and not entry.islnk()
                if len(parts)==1:continue
                rel=pathlib.Path(*parts[1:]);assert str(rel) not in seen;seen.add(str(rel))
                target=dest/rel
                if entry.isdir():target.mkdir(parents=True,exist_ok=True)
                else:
                    assert entry.isfile();target.parent.mkdir(parents=True,exist_ok=True)
                    with tf.extractfile(entry) as source,target.open('xb') as output:shutil.copyfileobj(source,output,1024*1024)
                    target.chmod(0o755 if str(rel)==row['name'] else 0o644)
        for directory in [root/'build'/'native',dest]+[p for p in dest.rglob('*') if p.is_dir()]:directory.chmod(0o755)
        assert sha(dest/row['name'])==row['binarySha256'], 'Native executable hash mismatch'

def stage(root,m,offline_source,allow_public):
    # Refuse a preexisting scratch path; never overwrite an unknown user's files/config.
    root.mkdir(mode=0o700)
    (root/'owned-proof-staging.json').write_text(json.dumps({'schema':'factory-d1-owned-staging-v1','lock':m['lockSha256']}))
    for name in ['package.json','package-lock.json']:shutil.copyfile(INPUTS/name,root/name)
    for row in artifacts(m):
        target=artifact_path(root,row);target.parent.mkdir(exist_ok=True)
        if offline_source:
            source=artifact_path(offline_source,row);verify_artifact(source,row);shutil.copyfile(source,target)
        else:
            assert allow_public, 'Explicit --allow-public-downloads or --artifacts-from is required'
            acquire(root,row,m)
    # No dependency hooks, audit, registry queries, auth/user npmrc or inherited credential environment.
    for name in ['home','npm-cache']:(root/name).mkdir()
    for name in ['empty-npmrc','empty-global-npmrc']:(root/name).touch()
    env={'PATH':os.environ['PATH'],'HOME':str(root/'home'),'NO_UPDATE_NOTIFIER':'1'}
    npm=shutil.which('npm');assert npm, 'npm 11.20.0 must already be provisioned by the operator'
    common=['--offline','--ignore-scripts','--audit=false','--fund=false','--update-notifier=false','--cache='+str(root/'npm-cache'),
            '--userconfig='+str(root/'empty-npmrc'),'--globalconfig='+str(root/'empty-global-npmrc')]
    def npm_run(argv):
        result=subprocess.run([npm]+argv+common,cwd=root,env=env,umask=0o022,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=300)
        assert len(result.stdout)<=1024**2, 'npm diagnostic bound'
        with (root/'npm-offline.log').open('ab') as log:log.write(result.stdout)
        assert result.returncode==0, 'Offline npm failed; inspect private npm-offline.log'
        usage(root);return result.stdout.decode().strip()
    assert npm_run(['--version'])=='11.20.0', 'Use the frozen npm 11.20.0 staging tool'
    npm_run(['cache','add']+[str(artifact_path(root,row)) for row in m['packages']])
    npm_run(['ci'])
    installed=tree_identity(root)
    assert all(installed[k]==m['installedTree'][k] for k in installed), 'Installed dependency tree differs from frozen proof'
    build=root/'build';build.mkdir();(build/'runtime').mkdir()
    build.chmod(0o755);(build/'runtime').chmod(0o755)
    shutil.copytree(root/'node_modules',build/'runtime'/'node_modules',symlinks=True)
    shutil.copyfile(root/'package.json',build/'runtime'/'package.json');(build/'runtime'/'package.json').chmod(0o644)
    for name in ['Dockerfile','capabilities.mjs']:
        shutil.copyfile(SOURCE/name,build/name);(build/name).chmod(0o644)
    native_context(root,m)
    return {'outcome':'PASS: frozen offline install/build context only; image build/gates NOT RUN','installedTree':installed,'scratchBytes':usage(root)}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['verify','stage']);parser.add_argument('scratch',type=pathlib.Path)
    parser.add_argument('--artifacts-from',type=pathlib.Path);parser.add_argument('--allow-public-downloads',action='store_true')
    args=parser.parse_args();m=manifest();root=args.scratch.resolve()
    if args.action=='verify':
        expanded=sum(verify_artifact(artifact_path(root,row),row) for row in artifacts(m));installed=tree_identity(root)
        assert all(installed[k]==m['installedTree'][k] for k in installed)
        result={'outcome':'PASS: complete locked artifacts/SRI and installed tree; no model/image calls','packages':len(m['packages']),
                'expandedArchiveBytes':expanded,'installedTree':installed,'scratchBytes':usage(root)}
    else:result=stage(root,m,args.artifacts_from.resolve() if args.artifacts_from else None,args.allow_public_downloads)
    print(json.dumps(result,indent=2))
if __name__=='__main__':main()
