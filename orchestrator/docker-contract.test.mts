// Cheap D1 units: budgets, immutable policy/input binding, independent outcomes and offline image holds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGENT_CEILINGS, AGENT_DEFAULTS, TEST_CEILINGS, TEST_DEFAULTS, assessDockerImage, classifyDockerResult,
  makeDockerExecutionSpec, parseDockerExecutionToml, resolveDockerBudgets, retainedStorageProfile,
  type ExecutionRequest, type ImageCapabilityObservation, type CommandOutcome, type CleanupOutcome } from './docker-contract.mts';
const hash = (c: string) => c.repeat(64);
function request(): ExecutionRequest {
  return { role: 'implementation', family: 'openai', uid: 1000, gid: 1000, budgets: resolveDockerBudgets(),
    owner: { project: 'project', batch: 'batch', ticket: 'ticket', run: 'run', attempt: 'attempt', nonce: 'fresh-nonce' },
    inputs: { runtimeDigest: hash('1'), dependencyDigest: hash('2'), imageId: 'sha256:' + hash('3'),
      baseDigest: hash('4'), candidateDigest: null, requirementsDigest: hash('5') } };
}
const config = 'version = 3\n[execution]\nimage = "project/proof:pinned-locally"\n';
test('approved defaults, built-in ceilings and downward-only host limits use one resolver', () => {
  const c = parseDockerExecutionToml(config);
  assert.deepEqual(c.budgets.agent, { cpus: 2, memory_mib: 4096, pids: 256, wall_seconds: 900, workspace_mib: 4096, output_mib: 4, export_mib: 16, changed_paths: 1000 });
  assert.deepEqual(c.budgets.test, { cpus: 1, memory_mib: 2048, pids: 256, wall_seconds: 840, workspace_mib: 2048, output_mib: 4 });
  assert.deepEqual(AGENT_CEILINGS, { cpus: 4, memory_mib: 8192, pids: 512, wall_seconds: 1800, workspace_mib: 16384, output_mib: 16, export_mib: 64, changed_paths: 10000 });
  assert.deepEqual(TEST_CEILINGS, { cpus: 4, memory_mib: 8192, pids: 512, wall_seconds: 1800, workspace_mib: 16384, output_mib: 16 });
  assert.throws(() => resolveDockerBudgets({}, { workspace_mib: 16385 }), /ceiling/);
  const lower = parseDockerExecutionToml(config, { agent: { memory_mib: 2048, cpus: 1 }, test: { wall_seconds: 600 } });
  assert.equal(lower.budgets.agent.memory_mib, 2048); assert.equal(lower.budgets.agent.cpus, 1); assert.equal(lower.budgets.test.wall_seconds, 600);
  assert.equal(parseDockerExecutionToml(config + '[execution.agent]\ncpus=3.5\n').budgets.agent.cpus, 3.5);
  assert.throws(() => resolveDockerBudgets({}, {}, { agent: { memory_mib: 8193 } }), /raised/);
  assert.throws(() => resolveDockerBudgets({ cpus: 2 }, {}, { agent: { cpus: 1 } }), /ceiling/);
  for (const [key, bad] of [['pids', 1.5], ['memory_mib', 0], ['cpus', NaN], ['export_mib', 65], ['changed_paths', 10001], ['pids', null]] as const)
    assert.throws(() => resolveDockerBudgets({ [key]: bad }), /invalid|ceiling/);
  assert.throws(() => resolveDockerBudgets({}, { export_mib: 1 }), /unknown/);
});
test('new schema refuses old versions, setup hooks, arbitrary execution/isolation fields and invalid TOML', () => {
  for (const text of [config.replace('version = 3', 'version = 2'), config + '[sandbox]\nimage="old"\n',
    config + 'setup=[]\n', config + '[execution.agent]\nprivileged=true\n', config + '[execution.test]\nnetwork="host"\n',
    config + '[execution.agent]\ncpus=2\ncpus=3\n', config.replace('project/proof:pinned-locally', '--privileged')]) assert.throws(() => parseDockerExecutionToml(text));
  assert.throws(() => resolveDockerBudgets(null), /table/);
  assert.throws(() => resolveDockerBudgets({}, {}, { network: 'host' } as any), /unknown/);
});
test('role specifications fix isolation, Pi family policy and read/write inputs without project overrides', () => {
  const { spec } = makeDockerExecutionSpec(request());
  assert.equal(spec.isolation.hostMounts, false); assert.equal(spec.isolation.dockerSocket, false);
  assert.equal(spec.isolation.readOnlyRoot, true); assert.equal(spec.isolation.setupHooks, false);
  assert.equal(spec.isolation.enginePull, false); assert.equal(spec.isolation.engineBuild, false);
  assert.equal(spec.isolation.workspace, 'private-writable'); assert.equal(spec.model?.agent, 'pi'); assert.equal(spec.model?.thinking, 'high');
  assert.equal(spec.model?.model, 'openai/gpt-6.1-terra');
  const review = makeDockerExecutionSpec({ ...request(), role: 'code-review', family: 'anthropic', inputs: { ...request().inputs, candidateDigest: hash('6') } }).spec;
  assert.equal(review.model?.model, 'pi-claude-subscription/claude-opus-5-5');
  assert.equal(review.isolation.workspace, 'read-only-inputs-private-scratch');
  const testRequest = { ...request(), role: 'test' as const, family: undefined, testCommand: ['node', '--test'], inputs: { ...request().inputs, candidateDigest: hash('6') } };
  const testSpec = makeDockerExecutionSpec(testRequest).spec;
  assert.equal(testSpec.model, null); assert.equal(testSpec.isolation.network, 'none'); assert.equal(testSpec.isolation.credential, null);
  assert.deepEqual(testSpec.budget, TEST_DEFAULTS);
  assert.deepEqual(testSpec.testCommand, ['node', '--test']);
  assert.notEqual(makeDockerExecutionSpec(testRequest).bindingDigest, makeDockerExecutionSpec({ ...testRequest, testCommand: ['node', '--test', 'different.mjs'] }).bindingDigest);
  assert.throws(() => makeDockerExecutionSpec({ ...testRequest, testCommand: [] }), /literal argv/);
  assert.throws(() => makeDockerExecutionSpec({ ...request(), testCommand: ['bash'] }), /Factory-owned/);
  assert.throws(() => makeDockerExecutionSpec({ ...request(), role: 'test' }), /candidate/);
  assert.throws(() => makeDockerExecutionSpec({ ...request(), role: 'test', inputs: { ...request().inputs, candidateDigest: hash('6') } }), /no provider/);
  for (const uid of [0, -1, 1.5]) assert.throws(() => makeDockerExecutionSpec({ ...request(), uid }), /non-root/);
  assert.throws(() => makeDockerExecutionSpec({ ...request(), isolation: { hostMounts: true } } as any), /override/);
  assert.throws(() => makeDockerExecutionSpec({ ...request(), family: 'other' as any }), /family/);
  assert.throws(() => { (spec.isolation as any).hostMounts = true; }, TypeError);
});
test('every immutable input, private owner, image, role and budget change creates a different execution binding', () => {
  const r = request(), original = makeDockerExecutionSpec(r).bindingDigest;
  for (const key of ['project', 'batch', 'ticket', 'run', 'attempt', 'nonce'] as const)
    assert.notEqual(makeDockerExecutionSpec({ ...r, owner: { ...r.owner, [key]: 'different' } }).bindingDigest, original);
  for (const key of ['runtimeDigest', 'dependencyDigest', 'baseDigest', 'requirementsDigest', 'candidateDigest'] as const)
    assert.notEqual(makeDockerExecutionSpec({ ...r, inputs: { ...r.inputs, [key]: hash('a') } }).bindingDigest, original);
  assert.notEqual(makeDockerExecutionSpec({ ...r, inputs: { ...r.inputs, imageId: 'sha256:' + hash('a') } }).bindingDigest, original);
  assert.notEqual(makeDockerExecutionSpec({ ...r, budgets: resolveDockerBudgets({ pids: 300 }) }).bindingDigest, original);
  assert.notEqual(makeDockerExecutionSpec({ ...r, role: 'analysis' }).bindingDigest, original);
  assert.throws(() => makeDockerExecutionSpec({ ...r, inputs: { ...r.inputs, imageId: 'project:moving' } }), /immutable/);
});
test('storage anchor resources are subtracted and all private writable bytes/RAM retention are accounted', () => {
  const p = retainedStorageProfile(AGENT_DEFAULTS);
  assert.deepEqual(p.holder, { cpus: 0.05, memoryMiB: 64, pids: 8 });
  assert.equal(p.writer.memoryMiB, 4032); assert.equal(p.writer.pids, 248); assert.equal(p.writer.cpus, 1.95);
  assert.equal(p.workspaceInodes, 131072); assert.equal(p.writableStorageMiB, 4242); assert.equal(p.hostRamReservationMiB, 8338);
  assert.throws(() => retainedStorageProfile({ ...AGENT_DEFAULTS, memory_mib: 64 }), /anchor/);
});
test('exit/timeout/cancellation/transport uncertainty and cleanup are independent facts', () => {
  const binding = makeDockerExecutionSpec(request()).bindingDigest;
  const output = { capturedBytes: 8, truncated: false, requiredEvidenceLost: false };
  const cases: [CommandOutcome, CleanupOutcome, boolean, boolean][] = [
    [{ kind: 'exit', code: 0 }, { kind: 'unknown' }, true, false],
    [{ kind: 'exit', code: 1 }, { kind: 'confirmed-absent' }, false, true],
    [{ kind: 'timeout' }, { kind: 'retained' }, false, false],
    [{ kind: 'cancelled' }, { kind: 'pending' }, false, false],
    [{ kind: 'transport-lost' }, { kind: 'identity-mismatch' }, false, false],
    [{ kind: 'unknown' }, { kind: 'confirmed-absent' }, false, true],
  ];
  for (const [command, cleanup, success, release] of cases) {
    const result = classifyDockerResult({ bindingDigest: binding, command, cleanup, output }, binding, 1024);
    assert.equal(result.commandSucceeded, success); assert.equal(result.capacityReleasable, release);
  }
  const result = { bindingDigest: binding, command: { kind: 'exit', code: 0 } as const, cleanup: { kind: 'retained' } as const,
    output: { ...output, truncated: true, requiredEvidenceLost: true } };
  assert.equal(classifyDockerResult(result, binding, 1024).evidenceUsable, false);
  assert.throws(() => classifyDockerResult(result, hash('f'), 1024), /different/);
  assert.throws(() => classifyDockerResult({ ...result, output: { ...output, capturedBytes: 1025 } }, binding, 1024), /bounded output/);
});
test('missing or non-object command outcome is a contract error, not a TypeError', () => {
  const binding = makeDockerExecutionSpec(request()).bindingDigest;
  const output = { capturedBytes: 8, truncated: false, requiredEvidenceLost: false };
  for (const command of [null, undefined, 'exit', ['exit'], 0]) {
    assert.throws(() => classifyDockerResult({ bindingDigest: binding, command, cleanup: { kind: 'confirmed-absent' }, output } as any, binding, 1024),
      (error: unknown) => error instanceof Error && !(error instanceof TypeError) && /command outcome: expected a data table/.test(error.message));
  }
});
function image(): ImageCapabilityObservation {
  return { imageId: 'sha256:' + hash('3'), invocationNonce: 'fresh', probeDigest: hash('b'), exitCode: 0, uid: 1000, gid: 1000,
    platform: 'linux/amd64', piVersion: '1.5.2', tools: ['read', 'write', 'edit', 'bash', 'grep', 'find', 'ls'],
    integrations: { openai: { version: '7.19.0', models: ['gpt-6-luna', 'gpt-6.1-terra', 'gpt-6.1-sol'] },
      anthropic: { extensionVersion: '1.6.0', claudeVersion: '2.1.321', models: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'] } },
    networkRequests: 0, modelRequests: 0, authCommands: 0 };
}
test('fresh offline image observations require the real selected integration and exact registry, never substitution', () => {
  const observed = image(), expected = { imageId: observed.imageId, invocationNonce: observed.invocationNonce, probeDigest: observed.probeDigest };
  assert.equal(assessDockerImage(observed, expected, 'openai').ready, true);
  assert.equal(assessDockerImage(observed, expected, 'anthropic').ready, true);
  for (const delta of [{ uid: 0 }, { exitCode: 1 }, { imageId: 'sha256:' + hash('f') }, { invocationNonce: 'stale' },
    { probeDigest: hash('c') }, { tools: ['read'] }, { modelRequests: 1 }, { authCommands: 1 }, { networkRequests: 1 }, { piVersion: '' }])
    assert.equal(assessDockerImage({ ...observed, ...delta }, expected, 'openai').ready, false);
  const onlyOpenai = { ...observed, integrations: { openai: observed.integrations.openai } };
  assert.equal(assessDockerImage(onlyOpenai, expected, 'anthropic').ready, false);
  assert.equal(assessDockerImage({ ...observed, integrations: { anthropic: { ...observed.integrations.anthropic!, claudeVersion: '' } } }, expected, 'anthropic').ready, false);
  assert.equal(assessDockerImage({ ...observed, integrations: { openai: { version: '7.19.0', models: ['gpt-other'] } } }, expected, 'openai').ready, false);
});
