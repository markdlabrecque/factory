// Opt-in trusted storage stressor. Runs only in the pinned proof image; never exports project data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const expected = Number(process.argv[1]);
assert([2 * 1024 ** 3, 4 * 1024 ** 3].includes(expected));
assert.notEqual(process.getuid(), 0);
const page = Buffer.alloc(1024 * 1024, 0x5a);
const observations = [];
function quota(path, bytes, inodeLimit) {
  const before = fs.statfsSync(path);
  assert.equal(before.blocks * before.bsize, bytes);
  const file = `${path}/d1-byte-fill`;
  const fd = fs.openSync(file, 'wx');
  let written = 0, error;
  try {
    while (written <= bytes) written += fs.writeSync(fd, page, 0, Math.min(page.length, bytes + 4096 - written));
  } catch (e) { error = e.code; }
  finally { fs.closeSync(fd); }
  const full = fs.statfsSync(path);
  assert.equal(error, 'ENOSPC');
  assert.equal(full.bavail, 0);
  assert.equal(written, bytes);
  fs.unlinkSync(file);
  let files = 0;
  try { while (files <= inodeLimit) { fs.closeSync(fs.openSync(`${path}/d1-inode-${files}`, 'wx')); files++; } }
  catch (e) { error = e.code; }
  assert.equal(error, 'ENOSPC');
  const inodeFull = fs.statfsSync(path);
  assert.equal(inodeFull.ffree, 0);
  assert.equal(files, inodeLimit - 1); // one inode is the tmpfs root
  for (let i = 0; i < files; i++) fs.unlinkSync(`${path}/d1-inode-${i}`);
  observations.push({ path, bytes, inodeLimit, writtenBeforeENOSPC: written, filesBeforeENOSPC: files,
    byteLimitError: 'ENOSPC', inodeLimitError: 'ENOSPC', before, full, inodeFull });
}
quota('/workspace', expected, expected / 32768);
quota('/session', 67108864, 4096);
quota('/tmp', 67108864, 4096);
quota('/artifacts', 16777216, 1024);
quota('/dev/shm', 1048576, 256);
const denied = {};
for (const path of ['/root-write-probe','/credentials/write-probe','/etc/hosts','/etc/hostname','/etc/resolv.conf','/dev/d1-write-probe']) {
  try { const fd = fs.openSync(path, 'a'); fs.closeSync(fd); throw new Error(`Unexpected writable path: ${path}`); }
  catch (e) { assert(['EROFS','EACCES','EPERM'].includes(e.code), `${path}: ${e.code}`); denied[path] = e.code; }
}
// Message queues are not ordinary files; bound their dedicated kernel interface, not open(O_CREAT).
const limits = fs.readFileSync('/proc/self/limits', 'utf8');
assert.match(limits, /Max msgqueue size\s+0\s+0/);
assert.match(limits, /Max open files\s+1024\s+1024/);
assert.equal(process.getuid(), 1000); assert.equal(process.getgid(), 1000);
assert(!fs.existsSync('/var/run/docker.sock') && !fs.existsSync('/workspace/.git'));
const removedBaseContent = {};
for (const path of ['/app', '/root', '/home/node']) {
  removedBaseContent[path] = fs.existsSync(path) ? fs.readdirSync(path) : null;
  assert(removedBaseContent[path] === null || removedBaseContent[path].length === 0, 'Unrelated base project/home content remained');
}
denied['/dev/mqueue'] = 'RLIMIT_MSGQUEUE=0';
const cgroup = {};
for (const name of ['memory.max','memory.swap.max','memory.peak','memory.events','pids.max','pids.peak','cpu.max']) cgroup[name] = fs.readFileSync(`/sys/fs/cgroup/${name}`, 'utf8').trim();
console.log(JSON.stringify({ observations, denied, removedBaseContent, cgroup, uid: process.getuid(), memory: process.memoryUsage(),
  note: 'Quota exhaustion is deliberately measured at the approved 8 GiB memory ceiling, not claimed as fully usable tmpfs capacity at default memory.' }));
