// Pure D1 Docker execution/image/budget contracts. No Docker, credentials, providers or legacy runtime fallback.
import { createHash } from 'node:crypto';
import { parse } from './vendor/smol-toml/index.js';
import { AGENT_POLICY, MODEL_POLICY, MODEL_POLICY_ID, modelForRole, type ModelFamily, type ModelTier } from './model-policy.mts';

export const DOCKER_POLICY_ID = 'factory-docker-execution-v1';
export const DOCKER_CONFIG_VERSION = 3;
export type DockerRole = 'analysis' | 'implementation' | 'test-review' | 'code-review' | 'test' | 'recovery' | 'supervisor' | 'gate-review';
export type Budget = Readonly<{ cpus: number; memory_mib: number; pids: number; wall_seconds: number;
  workspace_mib: number; output_mib: number }>;
export type AgentBudget = Budget & Readonly<{ export_mib: number; changed_paths: number }>;
export type HostCeilings = Readonly<{ agent?: Partial<AgentBudget>; test?: Partial<Budget> }>;
export const AGENT_DEFAULTS: AgentBudget = Object.freeze({ cpus: 2, memory_mib: 4096, pids: 256, wall_seconds: 900,
  workspace_mib: 4096, output_mib: 4, export_mib: 16, changed_paths: 1000 });
export const TEST_DEFAULTS: Budget = Object.freeze({ cpus: 1, memory_mib: 2048, pids: 256, wall_seconds: 840, workspace_mib: 2048, output_mib: 4 });
export const AGENT_CEILINGS: AgentBudget = Object.freeze({ cpus: 4, memory_mib: 8192, pids: 512, wall_seconds: 1800,
  workspace_mib: 16384, output_mib: 16, export_mib: 64, changed_paths: 10000 });
export const TEST_CEILINGS: Budget = Object.freeze({ cpus: 4, memory_mib: 8192, pids: 512, wall_seconds: 1800, workspace_mib: 16384, output_mib: 16 });
export type DockerBudgets = Readonly<{ agent: AgentBudget; test: Budget }>;
export type DockerConfig = Readonly<{ version: 3; image: string; budgets: DockerBudgets }>;

function need(ok: unknown, message: string): asserts ok { if (!ok) throw new Error(message); }
function table(value: unknown, allowed: readonly string[], name: string): Record<string, unknown> {
  need(value && typeof value === 'object' && !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value)), `${name}: expected a data table`);
  need(Object.keys(value).every(k => allowed.includes(k)), `${name}: unknown/obsolete key or isolation override`);
  return value as Record<string, unknown>;
}
function budget(raw: unknown, defaults: Budget | AgentBudget, builtIn: Budget | AgentBudget, host: unknown, name: string) {
  const keys = Object.keys(defaults), project = table(raw === undefined ? {} : raw, keys, name), ceilings = table(host === undefined ? {} : host, keys, 'host ceilings');
  const out: Record<string, number> = {};
  for (const key of keys) {
    const maximum = (builtIn as any)[key], ceiling = Object.hasOwn(ceilings, key) ? ceilings[key] : maximum;
    const valid = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0 && (key === 'cpus' ? v >= 0.1 : Number.isSafeInteger(v));
    need(valid(ceiling) && ceiling <= maximum, `host ceilings: invalid or raised ${key}`);
    const value = Object.hasOwn(project, key) ? project[key] : Math.min((defaults as any)[key], ceiling);
    need(valid(value) && value <= ceiling, `${name}: ${key} exceeds effective ceiling or is invalid`);
    out[key] = value;
  }
  return Object.freeze(out) as unknown as AgentBudget;
}
/** One resolver for execution and inspection. Host ceilings can only lower; omitted defaults clamp downward. */
export function resolveDockerBudgets(agent: unknown = {}, test: unknown = {}, host: HostCeilings = {}): DockerBudgets {
  table(host, ['agent', 'test'], 'host ceilings');
  return Object.freeze({ agent: budget(agent, AGENT_DEFAULTS, AGENT_CEILINGS, host.agent, 'execution.agent'),
    test: budget(test, TEST_DEFAULTS, TEST_CEILINGS, host.test, 'execution.test') });
}
/** D1 execution-document schema, not a conversion branch or the installed project-loader cutover (D5). */
export function parseDockerExecutionToml(text: string, host: HostCeilings = {}): DockerConfig {
  need(typeof text === 'string' && Buffer.byteLength(text) <= 256 * 1024, 'Execution configuration is oversized');
  let raw: Record<string, unknown>;
  try { raw = parse(text); } catch { throw new Error('Invalid execution TOML; source text is not echoed'); }
  const root = table(raw, ['version', 'execution'], 'configuration');
  need(root.version === DOCKER_CONFIG_VERSION, 'Execution configuration requires version = 3; no conversion or fallback');
  const execution = table(root.execution, ['image', 'agent', 'test'], 'execution');
  need(typeof execution.image === 'string' && /^[a-z0-9][a-zA-Z0-9._:/@-]{0,254}$/.test(execution.image), 'execution.image: expected a local Docker image reference');
  return Object.freeze({ version: 3, image: execution.image, budgets: resolveDockerBudgets(execution.agent, execution.test, host) });
}

export type InputBinding = Readonly<{ runtimeDigest: string; dependencyDigest: string; imageId: string;
  baseDigest: string; candidateDigest: string | null; requirementsDigest: string }>;
export type OwnerBinding = Readonly<{ project: string; batch: string; ticket: string; run: string; attempt: string; nonce: string }>;
export type ExecutionRequest = Readonly<{ role: DockerRole; family?: ModelFamily; implementationTier?: ModelTier;
  owner: OwnerBinding; inputs: InputBinding; budgets: DockerBudgets; uid: number; gid: number; testCommand?: readonly string[] }>;
const ROLES: readonly DockerRole[] = ['analysis', 'implementation', 'test-review', 'code-review', 'test', 'recovery', 'supervisor', 'gate-review'];
const digest = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
export const isDockerImageId = (v: unknown): v is string => typeof v === 'string' && /^sha256:[a-f0-9]{64}$/.test(v);
export function canonicalDigest(value: unknown): string {
  const canonical = (v: any): any => {
    if (Array.isArray(v)) return v.map(canonical);
    if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])]));
    need(v === null || typeof v === 'string' || typeof v === 'boolean' || typeof v === 'number' && Number.isFinite(v), 'Noncanonical identity value');
    return v;
  };
  return createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
}
export function workspaceInodes(workspaceMiB: number): number {
  need(Number.isSafeInteger(workspaceMiB) && workspaceMiB > 0 && workspaceMiB <= 16384, 'Invalid workspace size');
  return workspaceMiB * 32; // one inode per 32 KiB, including the filesystem root
}
export const PRIVATE_STORAGE = Object.freeze({ sessionMiB: 64, temporaryMiB: 64, artifactsMiB: 16, sharedMemoryMiB: 1,
  credentialMiB: 1, helperSharedMemoryMiB: 1, sessionInodes: 4096, temporaryInodes: 4096, artifactInodes: 1024,
  sharedMemoryInodes: 256, credentialInodes: 64 });
/** Resource accounting for the proven data-only retention anchor, not a project service/second agent. */
export function retainedStorageProfile(b: Budget) {
  need(b.cpus > 0.05 && b.memory_mib > 64 && b.pids > 8, 'Budget cannot accommodate the private storage anchor');
  return Object.freeze({ writer: Object.freeze({ cpus: b.cpus - 0.05, memoryMiB: b.memory_mib - 64, pids: b.pids - 8 }),
    holder: Object.freeze({ cpus: 0.05, memoryMiB: 64, pids: 8 }), workspaceInodes: workspaceInodes(b.workspace_mib),
    writableStorageMiB: b.workspace_mib + 64 + 64 + 16 + 1 + 1,
    // tmpfs pages can outlive/reparent beyond the task cgroup. Keep a separate, conservative RAM reservation.
    hostRamReservationMiB: b.memory_mib + b.workspace_mib + 64 + 64 + 16 + 1 + 1 });
}
export function makeDockerExecutionSpec(request: ExecutionRequest) {
  const r = table(request, ['role', 'family', 'implementationTier', 'owner', 'inputs', 'budgets', 'uid', 'gid', 'testCommand'], 'execution request');
  need(ROLES.includes(request.role), 'Unsupported Docker role');
  const owner = table(r.owner, ['project', 'batch', 'ticket', 'run', 'attempt', 'nonce'], 'owner');
  need(Object.keys(owner).length === 6 && Object.values(owner).every(v => typeof v === 'string' && Buffer.byteLength(v) <= 256 && !!v.trim() && !/[\x00-\x1f\x7f]/.test(v)), 'Incomplete private owner binding');
  const inputs = table(r.inputs, ['runtimeDigest', 'dependencyDigest', 'imageId', 'baseDigest', 'candidateDigest', 'requirementsDigest'], 'inputs');
  need(Object.keys(inputs).length === 6 && isDockerImageId(inputs.imageId) && ['runtimeDigest', 'dependencyDigest', 'baseDigest', 'requirementsDigest'].every(k => digest(inputs[k])) && (inputs.candidateDigest === null || digest(inputs.candidateDigest)), 'Incomplete immutable input binding');
  if (['test-review', 'code-review', 'test'].includes(request.role)) need(digest(inputs.candidateDigest), 'Review/test requires an exact sealed candidate');
  need(Number.isSafeInteger(request.uid) && request.uid > 0 && request.uid <= 2147483647 && Number.isSafeInteger(request.gid) && request.gid > 0 && request.gid <= 2147483647, 'Effective UID/GID must be explicit and non-root');
  const budgets = table(r.budgets, ['agent', 'test'], 'budgets');
  need(Object.keys(budgets).length === 2, 'Both resolved budget profiles are required');
  const effective = resolveDockerBudgets(budgets.agent, budgets.test);
  const isTest = request.role === 'test';
  let model = null;
  if (isTest) {
    need(request.family === undefined && request.implementationTier === undefined, 'Tests receive no provider/model/credential');
    need(Array.isArray(request.testCommand) && request.testCommand.length > 0 && request.testCommand.length <= 128 &&
      request.testCommand.every(arg => typeof arg === 'string' && !arg.includes('\0') && Buffer.byteLength(arg) <= 4096) &&
      !!request.testCommand[0] && request.testCommand.reduce((n, arg) => n + Buffer.byteLength(arg), 0) <= 65536,
      'Tests require bounded literal argv bound to the invocation');
  } else {
    need(request.testCommand === undefined, 'Agent role entrypoints are Factory-owned, not project command overrides');
    need(request.family === 'openai' || request.family === 'anthropic', 'Selected provider family is required; no substitution');
    need(request.implementationTier === undefined || ['small', 'mid', 'large'].includes(request.implementationTier), 'Invalid model tier');
    const role = request.role === 'test-review' || request.role === 'code-review' ? 'verification' : request.role === 'gate-review' ? 'gateReview' : request.role;
    model = Object.freeze(modelForRole(request.family, role as Exclude<DockerRole, 'test' | 'test-review' | 'code-review' | 'gate-review'>, request.implementationTier));
  }
  const selected = isTest ? effective.test : effective.agent;
  const spec = Object.freeze({ schema: DOCKER_POLICY_ID, modelPolicy: MODEL_POLICY_ID,
    owner: Object.freeze({ ...request.owner }), inputs: Object.freeze({ ...request.inputs }), role: request.role,
    uid: request.uid, gid: request.gid, model, testCommand: isTest ? Object.freeze([...request.testCommand!]) : null,
    budget: selected, storage: retainedStorageProfile(selected),
    isolation: Object.freeze({ readOnlyRoot: true, dropAllCapabilities: true, noNewPrivileges: true, privatePid: true,
      privateIpc: true, privateCgroupNamespace: true, hostMounts: false, dockerSocket: false, hostAuthStores: false,
      imageDefaults: false, setupHooks: false, services: false, compose: false, engineBuild: false, enginePull: false,
      daemonLogs: false, messageQueueBytes: 0, openFilesPerProcess: 1024, inheritedEnvironment: false, nativePiTools: !isTest,
      network: isTest ? 'none' : 'agent-egress', credential: isTest ? null : request.family,
      workspace: request.role === 'implementation' || request.role === 'recovery' || isTest ? 'private-writable' : 'read-only-inputs-private-scratch',
      explicitEntrypoint: true, stopWritersBeforeExport: true }) });
  return Object.freeze({ spec, bindingDigest: canonicalDigest(spec) });
}

export type CommandOutcome = Readonly<{ kind: 'exit'; code: number }> | Readonly<{ kind: 'timeout' | 'cancelled' | 'transport-lost' | 'unknown' }>;
export type CleanupOutcome = Readonly<{ kind: 'confirmed-absent' | 'retained' | 'pending' | 'unknown' | 'identity-mismatch' }>;
export type ExecutionResult = Readonly<{ bindingDigest: string; command: CommandOutcome; cleanup: CleanupOutcome;
  output: Readonly<{ capturedBytes: number; truncated: boolean; requiredEvidenceLost: boolean }> }>;
export function classifyDockerResult(result: ExecutionResult, expectedBinding: string, outputLimitBytes: number) {
  table(result, ['bindingDigest', 'command', 'cleanup', 'output'], 'execution result');
  need(digest(expectedBinding) && result.bindingDigest === expectedBinding, 'Result belongs to a different execution binding');
  need(Number.isSafeInteger(outputLimitBytes) && outputLimitBytes > 0 && outputLimitBytes <= 16 * 1024 ** 2, 'Invalid captured-output limit');
  // A missing/non-object command must fail the contract check, not throw a TypeError on property access.
  table(result.command, (result.command as any)?.kind === 'exit' ? ['kind', 'code'] : ['kind'], 'command outcome');
  table(result.cleanup, ['kind'], 'cleanup outcome');
  need(['exit', 'timeout', 'cancelled', 'transport-lost', 'unknown'].includes(result.command.kind), 'Unknown command outcome');
  if (result.command.kind === 'exit') need(Number.isSafeInteger(result.command.code) && result.command.code >= 0 && result.command.code <= 255, 'Invalid known exit');
  need(['confirmed-absent', 'retained', 'pending', 'unknown', 'identity-mismatch'].includes(result.cleanup.kind), 'Unknown cleanup outcome');
  table(result.output, ['capturedBytes', 'truncated', 'requiredEvidenceLost'], 'output');
  need(Number.isSafeInteger(result.output.capturedBytes) && result.output.capturedBytes >= 0 && result.output.capturedBytes <= outputLimitBytes && typeof result.output.truncated === 'boolean' && typeof result.output.requiredEvidenceLost === 'boolean', 'Invalid bounded output observation');
  return Object.freeze({ commandSucceeded: result.command.kind === 'exit' && result.command.code === 0,
    evidenceUsable: result.command.kind === 'exit' && result.command.code === 0 && !result.output.requiredEvidenceLost,
    capacityReleasable: result.cleanup.kind === 'confirmed-absent' });
}

export type ImageCapabilityObservation = Readonly<{ imageId: string; invocationNonce: string; probeDigest: string;
  exitCode: number; uid: number; gid: number; platform: string; piVersion: string; tools: readonly string[];
  integrations: Readonly<{ openai?: Readonly<{ version: string; models: readonly string[] }>;
    anthropic?: Readonly<{ extensionVersion: string; claudeVersion: string; models: readonly string[] }> }>;
  networkRequests: number; modelRequests: number; authCommands: number }>;
/** Observations must come from a fresh approved image-native probe, wrapped/bound by the host adapter. Not auth/readiness authority. */
export function assessDockerImage(observed: ImageCapabilityObservation, expected: { imageId: string; invocationNonce: string; probeDigest: string }, family: ModelFamily) {
  const holds: string[] = [];
  need(family === 'openai' || family === 'anthropic', 'Unknown family; no fallback');
  if (!isDockerImageId(expected.imageId) || !digest(expected.probeDigest) || !expected.invocationNonce) holds.push('Invalid host capability invocation');
  if (observed.imageId !== expected.imageId || observed.invocationNonce !== expected.invocationNonce || observed.probeDigest !== expected.probeDigest) holds.push('Capability evidence is not bound to this image/probe/attempt');
  if (observed.exitCode !== 0 || observed.platform !== 'linux/amd64' || !Number.isSafeInteger(observed.uid) || observed.uid <= 0 || !Number.isSafeInteger(observed.gid) || observed.gid <= 0) holds.push('Image must pass as an explicit non-root user on the supported Linux/amd64 endpoint');
  if (typeof observed.piVersion !== 'string' || !/^\d+\.\d+\.\d+/.test(observed.piVersion) || !Array.isArray(observed.tools) || ['read', 'write', 'edit', 'bash', 'find', 'grep', 'ls'].some(t => !observed.tools.includes(t))) holds.push('Provision real Pi and its native filesystem/shell tool registration');
  if (observed.networkRequests !== 0 || observed.modelRequests !== 0 || observed.authCommands !== 0) holds.push('Capability checks must be offline, credential-free and make no model/auth requests');
  const integration = observed.integrations?.[family];
  const models = Object.values(MODEL_POLICY[family]).map(m => m.slice(m.indexOf('/') + 1));
  if (!integration || !Array.isArray(integration.models) || models.some(m => !integration.models.includes(m))) holds.push(`Provision the selected ${family} integration and exact model registry; no family/model substitution`);
  if (family === 'openai' && (!observed.integrations?.openai?.version)) holds.push('Load the real built-in OpenAI implementation/SDK');
  if (family === 'anthropic' && (!observed.integrations?.anthropic?.extensionVersion || !observed.integrations?.anthropic?.claudeVersion)) holds.push('Provision pi-claude-subscription and a real Claude executable; built-in Anthropic alone is insufficient');
  return Object.freeze({ ready: holds.length === 0, holds: Object.freeze(holds), agent: AGENT_POLICY.agent });
}
