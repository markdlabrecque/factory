// Read-only batch preflight: each check's pass and fail outcome, exit code and credential redaction.
// Docker, tracker and credentials are in-process doubles; no daemon, provider or tracker is contacted.
import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { home, factoryBin } from './schedule-helpers.mts';
import { factoryToml } from './config-fixture.mts';
import { record } from '../src/manifest.mts';
import { batch } from '../src/commands/batch.mts';
import { checkImageCapabilities, type DockerCommand } from '../../orchestrator/capabilities.mts';
import type { TicketContextSource } from '../../orchestrator/ticket-context.mts';
import type { CheckDeps } from '../src/batch-check.mts';

const ID = `sha256:${'a'.repeat(64)}`, TOKEN = 'sk-ant-oat01-FIXTURE-SECRET-VALUE';
const BATCH_TESTS = '\n[ci]\nbatch_test_argv = ["node","--test","t.test.mts"]\nbatch_test_paths = ["t.test.mts"]\n';
/** Images present in the fake daemon; anything else fails inspection like a missing local image. */
const fakeDocker = (present: boolean): DockerCommand => async args => {
  if (args[0] === 'image' && present) return JSON.stringify([{ Id: ID, Config: { User: '1000:1000' } }]);
  if (args[0] === 'image') throw Error('No such image');
  switch (args[1]) { // only the explicit cache-seeding probe below reaches these
    case 'create': case 'start': case 'rm': return 'c';
    case 'inspect': return JSON.stringify([{ Name: `/${args[2]}`, Image: ID, Config: { Labels: { 'com.factory.preflight': args[2].replace('factory-preflight-', '') } }, State: { Status: 'exited', ExitCode: 0, OOMKilled: false, Error: '' } }]);
    case 'logs': return 'browser preflight OK';
    case 'ls': return '';
  }
  throw Error('unexpected docker call');
};
const ticketSource = (description: string): TicketContextSource => ({
  identity: { kind: 'github', host: 'github.com', project: 'owner/repo' },
  ticket: iid => ({ bytes: 1, value: { iid, title: 't', description, url: `https://github.com/owner/repo/issues/${iid}` } }),
  parentOf: () => ({ bytes: 1, value: null }),
  notes: () => ({ bytes: 1, value: { notes: [], nextPage: null } }),
});

function fixture(t: TestContext, o: { installed?: boolean; tests?: boolean; family?: string } = {}) {
  const { p } = home(t, 'factory-batch-check-');
  if (o.installed !== false) { mkdirSync(p.data, { recursive: true }); writeFileSync(p.runtimeDescriptor, '{}'); record(p, { kind: 'file', path: p.runtimeDescriptor }); }
  const root = join(p.home, 'site');
  mkdirSync(join(root, '.factory'), { recursive: true });
  writeFileSync(join(root, '.factory/factory.toml'), factoryToml('owner/repo', { image: 'gate-image' }) + (o.family ? `[agent]\nfamily = "${o.family}"\n` : '') + (o.tests === false ? '' : BATCH_TESTS));
  mkdirSync(p.config, { recursive: true });
  writeFileSync(p.projects, JSON.stringify({ version: 1, projects: [{ name: 'site', root }] }));
  return p;
}
async function run(p: ReturnType<typeof fixture>, args: string[], deps: CheckDeps, json = true, stateDir?: string) {
  let out = ''; const log = console.log; console.log = (s: string) => { out += s + '\n'; };
  const before = process.exitCode, savedState = process.env.SANDCASTLE_STATE_DIR; process.exitCode = undefined;
  if (stateDir) process.env.SANDCASTLE_STATE_DIR = stateDir; else delete process.env.SANDCASTLE_STATE_DIR;
  try { await batch(p, ['check', ...args], { json }, { uid: 1000, gid: 1000, ...deps }); return { out, code: process.exitCode ?? 0 }; }
  finally {
    console.log = log; process.exitCode = before;
    if (savedState === undefined) delete process.env.SANDCASTLE_STATE_DIR; else process.env.SANDCASTLE_STATE_DIR = savedState;
  }
}
const statuses = (out: string) => Object.fromEntries(JSON.parse(out).checks.map((c: { id: string; status: string }) => [c.id, c.status]));

test('a fully prepared anthropic project passes every check and exits 0 without printing the token', async t => {
  const p = fixture(t, { family: 'anthropic' });
  // Seed the capability cache through its real producer, as batch submit would.
  assert.equal((await checkImageCapabilities({ image: 'gate-image', uid: 1000, gid: 1000, stateDir: p.state, docker: fakeDocker(true) })).ok, true);
  const env = { CLAUDE_CODE_OAUTH_TOKEN: TOKEN };
  const r = await run(p, ['site', '7'], { env, docker: fakeDocker(true), source: () => ticketSource('Do it.\n\n**Model tier:** small\n') });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(statuses(r.out), { install: 'PASS', 'run-state': 'PASS', project: 'PASS', 'batch-tests': 'PASS', image: 'PASS', credential: 'PASS', ticket: 'PASS' });
  assert.match(r.out, /model tier small/);
  const human = await run(p, ['site'], { env, docker: fakeDocker(true) }, false);
  assert.match(human.out, /^PASS install: /m);
  for (const text of [r.out, human.out]) assert.ok(!text.includes(TOKEN));
});

test('each missing prerequisite fails with a fix hint and exit 1; nothing is written', async t => {
  const p = fixture(t, { installed: false, tests: false, family: 'anthropic' });
  const r = await run(p, ['site', '7'], { env: { CLAUDE_CODE_OAUTH_TOKEN: 'not-a-subscription-token' }, docker: fakeDocker(false), source: () => ticketSource('**Model tier:** huge') });
  assert.equal(r.code, 1);
  assert.deepEqual(statuses(r.out), { install: 'FAIL', 'run-state': 'PASS', project: 'PASS', 'batch-tests': 'FAIL', image: 'FAIL', credential: 'FAIL', ticket: 'FAIL' });
  for (const c of JSON.parse(r.out).checks.filter((c: { status: string }) => c.status === 'FAIL')) assert.ok(c.fix, c.id);
  assert.ok(!r.out.includes('not-a-subscription-token'));
  assert.deepEqual(readdirSync(p.home).sort(), ['.config', 'site'], 'no state, cache or install files created');
  const elsewhere = await run(p, ['site'], { env: {}, docker: fakeDocker(false) }, true, join(p.home, 'elsewhere'));
  assert.equal(elsewhere.code, 1); assert.equal(statuses(elsewhere.out)['run-state'], 'FAIL');
  const unset = await run(p, ['site'], { env: {}, docker: fakeDocker(false) });
  assert.match(JSON.parse(unset.out).checks.find((c: { id: string }) => c.id === 'credential').detail, /not set/);
  const toml = join(p.home, 'site/.factory/factory.toml'), shared = join(p.home, 'shared.toml');
  renameSync(toml, shared); symlinkSync(shared, toml);
  const linked = await run(p, ['site'], { env: {}, docker: fakeDocker(false) });
  assert.equal(linked.code, 1); assert.equal(statuses(linked.out).project, 'FAIL');
  writeFileSync(p.projects, JSON.stringify({ version: 1, projects: [{ name: 'gone', root: join(p.home, 'gone') }] }));
  const gone = await run(p, ['gone'], { env: {}, docker: fakeDocker(false) });
  assert.equal(gone.code, 1); assert.match(JSON.parse(gone.out).checks.find((c: { id: string }) => c.id === 'project').detail, /Checkout missing/);
});

test('present image without a cached probe warns, missing tier defaults to Mid, and openai needs OPENAI_API_KEY', async t => {
  const p = fixture(t);
  const ok = await run(p, ['site', '#3'], { env: { OPENAI_API_KEY: 'fixture-key' }, docker: fakeDocker(true), source: () => ticketSource('No tier here.') });
  assert.equal(ok.code, 0, ok.out);
  assert.deepEqual(statuses(ok.out), { install: 'PASS', 'run-state': 'PASS', project: 'PASS', 'batch-tests': 'PASS', image: 'WARN', credential: 'PASS', ticket: 'PASS' });
  assert.match(ok.out, /defaults to Mid/); assert.match(ok.out, /probe skipped/); assert.ok(!ok.out.includes('fixture-key'));
  const missing = await run(p, ['site'], { env: {}, docker: fakeDocker(true) });
  assert.equal(missing.code, 1); assert.equal(statuses(missing.out).credential, 'FAIL');
  const unreadable = await run(p, ['site', '9'], { env: { OPENAI_API_KEY: 'k' }, docker: fakeDocker(true), source: () => { throw Error('tracker offline'); } });
  assert.equal(unreadable.code, 1); assert.equal(statuses(unreadable.out).ticket, 'FAIL');
});

test('CLI: unregistered project fails and names the unchecked dependent checks; --json is rejected for submit', t => {
  const { home: dir } = home(t, 'factory-batch-check-cli-');
  const cli = (args: string[]) => spawnSync(process.execPath, [factoryBin, 'batch', ...args], { env: { ...process.env, FACTORY_HOME: dir, SANDCASTLE_STATE_DIR: undefined, CLAUDE_CODE_OAUTH_TOKEN: TOKEN }, encoding: 'utf8', timeout: 15000 });
  const r = cli(['check', 'nope', '--json']);
  assert.equal(r.status, 1, r.stderr);
  assert.deepEqual(statuses(r.stdout), { install: 'FAIL', 'run-state': 'PASS', project: 'FAIL' });
  assert.match(JSON.parse(r.stdout).checks.find((c: { id: string }) => c.id === 'project').detail, /not checked: batch tests, image, credential$/);
  assert.ok(!r.stdout.includes(TOKEN) && !r.stderr.includes(TOKEN));
  assert.deepEqual(readdirSync(dir), []);
  assert.match(cli(['submit', 'nope', '1', '--json']).stderr, /only supported by factory batch check/);
});
