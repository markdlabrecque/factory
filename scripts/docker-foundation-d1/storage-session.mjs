// Opt-in default-budget role/tool/retention probe. All code is host-controlled proof scaffolding.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
// Retain a bounded diagnostic until the host barrier reads it; the outer timeout still bounds this process.
const recordFailure = (error) => {
  fs.writeFileSync('/artifacts/probe-error.json', JSON.stringify({ error: String(error?.message ?? error).slice(0, 4096) }));
  setInterval(() => {}, 1000);
};
process.on('uncaughtException', recordFailure);
process.on('unhandledRejection', recordFailure);
// Deliberately run the real image preflight under EACH default profile before measuring overhead.
await import('/opt/factory-proof/runtime/capabilities.mjs');
// This file is part of the synthetic proposed candidate, not a session/exporter artifact.
const child = spawn(process.execPath, ['-e', `const fs=require('node:fs');process.on('SIGTERM',()=>{});fs.writeFileSync('/artifacts/child-ready','ready');setInterval(()=>fs.writeFileSync('/workspace/heartbeat.txt', 'retained heartbeat\\n'),20);`], { stdio: 'ignore' });
child.on('error', (error) => { throw error; });
const ready = setInterval(() => {
  if (!fs.existsSync('/artifacts/child-ready') || !fs.existsSync('/workspace/heartbeat.txt')) return;
  clearInterval(ready);
  const cgroup = {};
  for (const name of ['memory.max','memory.swap.max','memory.peak','memory.events','pids.max','pids.peak','cpu.max']) cgroup[name] = fs.readFileSync(`/sys/fs/cgroup/${name}`, 'utf8').trim();
  fs.writeFileSync('/artifacts/ready.json', JSON.stringify({ parent: process.pid, child: child.pid, cgroup,
    workspace: fs.statfsSync('/workspace'), memory: process.memoryUsage() }));
}, 10);
process.on('SIGTERM', () => {});
setInterval(() => {}, 1000);
