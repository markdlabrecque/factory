// Credential-free, image-native D1 preflight: real Pi tools/provider loading only, never generation or login.
import assert from 'node:assert/strict';
import cp from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';

assert.notEqual(process.getuid(), 0, 'Capability checks must run as the effective non-root user');
assert.equal(process.env.PI_OFFLINE, '1');
for (const key of Object.keys(process.env)) {
  assert(!/TOKEN|SECRET|PASSWORD|CREDENTIAL|AUTH|API_KEY/.test(key), `Unexpected credential environment key: ${key}`);
}
const denied = [];
const versionCommands = [];
const realExecSync = cp.execSync;
// Upstream registration asks for local auth status. Deny it, rather than start an auth command,
// patch upstream code, fabricate authentication, or substitute a fake Claude executable.
cp.execSync = (command, options) => {
  if (command === 'claude auth status') {
    denied.push(command);
    throw new Error('D1 preflight forbids auth probes');
  }
  assert.equal(command, 'claude --version', 'Unexpected registration subprocess');
  versionCommands.push(command);
  return realExecSync(command, { ...options, timeout: 5000, maxBuffer: 65536 });
};
syncBuiltinESMExports();
let networkAttempts = 0;
globalThis.fetch = () => { networkAttempts++; throw new Error('D1 preflight forbids network requests'); };

const pi = await import('@earendil-works/pi-coding-agent');
const ai = await import('@earendil-works/pi-ai');
// Load the real built-in OpenAI implementation and its SDK, not just a lazy catalog entry.
const openai = await import('@earendil-works/pi-ai/api/openai-responses');
assert.equal(typeof openai.stream, 'function');
assert.equal(typeof openai.streamSimple, 'function');
const runtime = await pi.ModelRuntime.create({
  credentials: new ai.InMemoryCredentialStore(), modelsPath: null,
  allowModelNetwork: false, refreshOnCreate: false,
});
const registry = new pi.ModelRegistry(runtime);
const extensionRuntime = pi.createExtensionRuntime();
// Pi's real extension loader supplies the ExtensionAPI; apply its queued registrations to the
// real registry as the session runner does. No imitation provider or ExtensionAPI is involved.
const loader = await import('./node_modules/@earendil-works/pi-coding-agent/dist/core/extensions/loader.js');
const extension = '/opt/factory-proof/runtime/node_modules/pi-claude-subscription/index.ts';
const loaded = await loader.loadExtensions([extension], '/workspace', pi.createEventBus(), extensionRuntime);
assert.deepEqual(loaded.errors, []);
assert.equal(loaded.extensions.length, 1);
assert.equal(extensionRuntime.pendingProviderRegistrations.length, 1);
for (const { name, config } of extensionRuntime.pendingProviderRegistrations) registry.registerProvider(name, config);
const models = {
  openai: ['gpt-6-luna', 'gpt-6.1-terra', 'gpt-6.1-sol'],
  'pi-claude-subscription': ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'],
};
for (const [provider, ids] of Object.entries(models)) {
  assert(registry.getProvider(provider), `Missing provider ${provider}`);
  for (const id of ids) assert(registry.find(provider, id), `Missing model ${provider}/${id}`);
}
assert.equal(typeof registry.getRegisteredProviderConfig('pi-claude-subscription').streamSimple, 'function');
assert.equal(denied.length, 1, 'Expected upstream auth-status probe to be denied, not executed');
assert.equal(versionCommands.length, 1, 'Real Claude version must be observed during registration');

const tools = [pi.createReadTool('/workspace'), pi.createWriteTool('/workspace'), pi.createEditTool('/workspace'),
  pi.createBashTool('/workspace'), pi.createFindTool('/workspace'), pi.createGrepTool('/workspace'), pi.createLsTool('/workspace')];
const tool = (name) => tools.find((t) => t.name === name);
await mkdir('/session/home', { recursive: true });
await tool('write').execute('d1-write', { path: 'native.txt', content: 'D1 native tool\n' });
const observed = await tool('read').execute('d1-read', { path: 'native.txt' });
assert(JSON.stringify(observed).includes('D1 native tool'));
await tool('edit').execute('d1-edit', { path: 'native.txt', edits: [{ oldText: 'D1 native tool', newText: 'D1 edited tool' }] });
const bash = await tool('bash').execute('d1-bash', {
  command: 'node -e \'require("node:fs").writeFileSync("generated.txt", "D1 generated\\n")\'', timeout: 5,
});
assert(!bash.isError, 'Native bash failed');
assert.equal(await readFile('/workspace/native.txt', 'utf8'), 'D1 edited tool\n');
assert.equal(await readFile('/workspace/generated.txt', 'utf8'), 'D1 generated\n');
for (const [name, parameters] of [
  ['find', { pattern: 'native.txt', path: '.' }],
  ['grep', { pattern: 'D1 edited tool', path: '.', literal: true }],
  ['ls', { path: '.' }],
]) {
  const result = await tool(name).execute('d1-' + name, parameters);
  assert(!result.isError && JSON.stringify(result).includes('native.txt'), `Native ${name} did not observe the candidate`);
}
const nativeToolVersions = {};
for (const command of ['fd', 'rg']) {
  const result = cp.spawnSync(command, ['--version'], { encoding: 'utf8', timeout: 5000, maxBuffer: 65536 });
  assert.equal(result.status, 0);
  nativeToolVersions[command] = result.stdout.split('\n')[0];
}
assert.equal(networkAttempts, 0);
const versions = {};
for (const name of ['@earendil-works/pi-coding-agent', '@earendil-works/pi-ai', 'openai', 'pi-claude-subscription', '@anthropic-ai/claude-code-linux-x64']) {
  versions[name] = JSON.parse(await readFile(new URL(`./node_modules/${name}/package.json`, import.meta.url), 'utf8')).version;
}
console.log(JSON.stringify({ schema: 'factory-d1-offline-capabilities-v1', uid: process.getuid(), versions,
  models, tools: tools.map((t) => t.name), realToolExecutions: tools.map((t) => t.name), nativeToolVersions,
  nativeToolChanges: ['native.txt', 'generated.txt'],
  realClaudeVersionChecks: versionCommands.length, deniedAuthProbes: denied, networkAttempts,
  paidSmoke: 'NOT RUN', memory: process.memoryUsage() }));
