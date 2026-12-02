// Read-only batch preflight: report each batch prerequisite as PASS/FAIL/WARN with a fix hint.
// Never writes state, builds or pulls images, starts containers, calls providers or writes to trackers.
// Image inspection uses `docker image inspect`; the browser probe is only reported from its existing success cache.
// Credentials are checked for presence and prefix only; their values never appear in results.
import { existsSync } from 'node:fs';
import { loadTomlConfig, type EffectiveConfig } from '../../orchestrator/project-config.mts';
import { requireProjectLayout } from '../../orchestrator/project-layout.mts';
import { cachedCapability, inspectImageIdentity, PROBE_HASH, type DockerCommand } from '../../orchestrator/capabilities.mts';
import { resolveTicketModel } from '../../orchestrator/models.mts';
import { commandContextSource } from '../../orchestrator/ticket-context-source.mts';
import { freezeTicketInput } from '../../orchestrator/ticket-input.mts';
import type { TicketContextSource } from '../../orchestrator/ticket-context.mts';
import { readManifest } from './manifest.mts';
import { batchRegistration } from './project-registry.mts';
import { runStateDir, ticketId } from './runs.mts';
import type { Paths } from './paths.mts';

export type CheckStatus = 'PASS' | 'FAIL' | 'WARN';
export type Check = { id: string; status: CheckStatus; detail: string; fix?: string };
export type CheckDeps = { env?: NodeJS.ProcessEnv; docker?: DockerCommand; uid?: number; gid?: number; source?: (config: EffectiveConfig) => TicketContextSource };

export async function batchCheck(p: Paths, project: string, ticket?: string, d: CheckDeps = {}) {
  const env = d.env ?? process.env, checks: Check[] = [];
  const add = (id: string, status: CheckStatus, detail: string, fix?: string) => checks.push({ id, status, detail, ...(fix ? { fix } : {}) });
  try {
    const installed = !!readManifest(p) && existsSync(p.runtimeDescriptor);
    add('install', installed ? 'PASS' : 'FAIL', installed ? 'Factory runtime manifest present' : 'Factory is not installed', installed ? undefined : 'Run factory install from a Factory checkout');
  } catch (e) { add('install', 'FAIL', `Install manifest unreadable: ${(e as Error).message}`, 'Run factory install to repair the installation'); }
  const dir = runStateDir(p);
  if (dir === p.state) add('run-state', 'PASS', `Run state in ${p.state}`);
  else add('run-state', 'FAIL', `SANDCASTLE_STATE_DIR points to ${dir}; batch requires the registered run-state directory ${p.state}`, 'Unset SANDCASTLE_STATE_DIR for factory batch commands');
  let config: EffectiveConfig | undefined;
  try {
    const root = batchRegistration(p, project).root;
    if (!existsSync(root)) throw Error(`Checkout missing: ${root}`);
    config = loadTomlConfig(requireProjectLayout(root).assets, { strictOriginals: true });
    if (config.workflow.mode !== 'factory') throw Error('batch does not run complete workflow overrides');
    add('project', 'PASS', `${project} registered at ${root}; configuration readable`);
  } catch (e) { add('project', 'FAIL', `Project ${project}: ${(e as Error).message}; not checked: batch tests, image, credential${ticket ? ', ticket' : ''}`, 'Run factory project add <checkout> and fix .factory/factory.toml'); }
  if (!config) return result(checks);
  const tests = config.config.batchTests;
  add('batch-tests', tests ? 'PASS' : 'FAIL', tests ? `ci.batch_test_argv: ${tests.argv.join(' ')}` : 'ci.batch_test_argv and ci.batch_test_paths are not configured',
    tests ? undefined : 'Add ci.batch_test_argv and ci.batch_test_paths to .factory/factory.toml');
  const uid = d.uid ?? process.getuid?.() ?? 1000, gid = d.gid ?? process.getgid?.() ?? 1000, image = config.config.image;
  const identity = await inspectImageIdentity({ image, uid, gid, docker: d.docker });
  if (!identity.ok) add('image', 'FAIL', `Image ${image}: ${identity.reason}`, `Build it locally: docker build -t ${image} --build-arg AGENT_UID=${uid} --build-arg AGENT_GID=${gid} .factory`);
  else if (cachedCapability(p.state, { imageId: identity.imageId, uid, gid, probeHash: PROBE_HASH })) add('image', 'PASS', `Image ${image} present; browser capability probe passed earlier`);
  else add('image', 'WARN', `Image ${image} present for ${uid}:${gid}; browser capability probe skipped (no cached result)`, 'batch submit runs the bounded probe once before the first member');
  const family = config.AGENT.family;
  if (family === 'anthropic') {
    const token = env.CLAUDE_CODE_OAUTH_TOKEN;
    add('credential', token?.startsWith('sk-ant-oat') ? 'PASS' : 'FAIL',
      !token ? 'CLAUDE_CODE_OAUTH_TOKEN is not set' : token.startsWith('sk-ant-oat') ? 'CLAUDE_CODE_OAUTH_TOKEN is set (sk-ant-oat prefix; validity not checked)' : 'CLAUDE_CODE_OAUTH_TOKEN does not have the sk-ant-oat prefix',
      token?.startsWith('sk-ant-oat') ? undefined : 'Pass a Claude subscription token only to the command: CLAUDE_CODE_OAUTH_TOKEN="$(cat <private token file>)" factory batch …');
  } else {
    const key = env.OPENAI_API_KEY;
    add('credential', key ? 'PASS' : 'FAIL', key ? 'OPENAI_API_KEY is set (validity not checked)' : 'OPENAI_API_KEY is not set', key ? undefined : 'Pass OPENAI_API_KEY only to the factory batch command');
  }
  if (ticket) {
    try {
      const iid = Number(ticketId(ticket)), t = config.TRACKER;
      const source = d.source?.(config) ?? commandContextSource({ kind: t.kind, host: t.host ?? t.gitlabHost!, project: t.project }, t.projectId, env);
      const model = resolveTicketModel(freezeTicketInput(source, iid).context.child.description, family);
      if (model.status === 'resolved') add('ticket', 'PASS', `#${iid} resolves model tier ${model.choice.tier}${model.choice.source === 'factory-default' ? ' (no Model tier declared; defaults to Mid)' : ''}`);
      else add('ticket', 'FAIL', `#${iid}: ${model.error}`, 'Declare exactly one **Model tier:** small, mid or large in the ticket description');
    } catch (e) { add('ticket', 'FAIL', `Ticket ${ticket} could not be read: ${(e as Error).message}`, 'Check the ticket number and that the tracker CLI (gh or glab) is logged in'); }
  }
  return result(checks);
}
const result = (checks: Check[]) => ({ version: 1, ok: !checks.some(c => c.status === 'FAIL'), checks });
export function checkLines(r: Awaited<ReturnType<typeof batchCheck>>): string[] {
  return r.checks.map(c => `${c.status} ${c.id}: ${c.detail}${c.fix && c.status !== 'PASS' ? ` — ${c.fix}` : ''}`);
}
