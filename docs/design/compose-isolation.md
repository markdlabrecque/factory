<!-- Proposed batch-path isolation: per-attempt Docker Compose projects, a credential broker and host-only integration writes. Not implemented; current contracts live in the documents it links to. -->
# Compose isolation for batch runs

Status: proposed, not implemented. This document describes a planned change to the batch path (`cli/src/batch-*.mts`, `orchestrator/batch-*.mts`). Until it ships, the [execution context](../execution-context.md) and [image readiness](../image-readiness.md) references describe current behavior.

## Problem

The batch implementer cannot do realistic application work. It runs Pi on the host with its tools turned off and asks the host to act for it through JSON requests (`read`, `search`, `list`, `edit`, `run`). Each `run` starts a new container from the latest commit with no network, a read-only root filesystem, the `nobody` user, no mounts, 1 CPU, 2 GB of memory and at most 60 seconds. A proposal gets at most 8 runs, and the whole role session is limited to 15 minutes (`LIMITS.roleMs` in `orchestrator/batch-sandbox.mts`). Gate tests use the same kind of container with a 14-minute limit (`runCheckout(..., 840)`).

That works for small CLI changes. It does not work for the projects Factory needs to serve:

- LAMP projects need a database and a web server running next to the code.
- Dependency installs (`composer install`, `npm ci`) need the network.
- Nothing carries over between runs, so every command starts cold, and no server can keep running between commands.
- Eight 60-second runs is far less than a normal edit, test and debug loop.

## What the isolation must protect against

In priority order:

1. **Filesystem accidents on the host.** An agent running `rm -rf $HOME` or editing another checkout must not damage anything outside its own ticket. This has happened in practice.
2. **Credential theft.** A prompt-injected agent should not be able to copy out the subscription credential, SSH keys, tracker tokens or other projects' `.env` files.
3. **Interference between concurrent tickets.** Tickets in a batch run in parallel (`Promise.all` in `cli/src/batch-dispatch.mts`), and several batches and interactive host agents can run at the same time. Ports, databases and caches must not collide.
4. **Influence over the merge decision.** Nothing the implementer leaves behind except commits may affect the gate tests or the reviews.

Accepted risks: agents have full outbound network access, so a running agent can send project source elsewhere or use the subscription while its run is live. Agent containers can reach other hosts on the network.

## Design summary

Each piece of agent or test work runs in its own [Docker Compose](https://docs.docker.com/compose/) project: a set of containers, one private network and named volumes started from one `compose.yaml` under one project name, and removed together with `docker compose -p <name> down -v`.

| Project | Name | Lifetime | Contents |
|---|---|---|---|
| Implementer | `factory-impl-<batch>-<ticket>-<attempt>` | One implementation round | `agent` (Pi with normal tools) plus the project's services |
| Gate | `factory-gate-<batch>-<ticket>-<attempt>` | One gate test run | A test runner plus the project's services, built from the proposed merge result only |
| Usability | `factory-ux-<batch>-<ticket>` | One usability review | Same template as the implementer, on the approved candidate |

A single long-running **broker** container holds the Anthropic credential for every project on the host.

What stays the same:

- The host is the only writer to the integration branch.
- Tests run on the proposed merge result against the current integration tip, and run again if the tip moves.
- Test and code reviewers are fresh, independent and read-only. They keep running on the host with the existing tool-less Pi sessions and host Git view (`openReviewView`). They do not need a shell.
- Revision limits, attempt budgets and batch accounting from [STRATEGY.md](../../STRATEGY.md) are unchanged.

## Implementer project

```
factory-impl-<batch>-<ticket>-<attempt>   (private network)
  agent  Pi with bash/edit/read tools, private clone in /workspace (named volume)
  web    php-fpm + nginx, or the Node app, reading the same volume
  db     mysql / mariadb / postgres, data in a named volume
  ...    any other services the project template declares
```

### Workspace

- At the start of a round, the host creates a fresh clone of the integration repository at the round's starting commit (the integration tip for the first round, the previous candidate for a revision). It uses a full copy (`git clone --no-local`), not a `git worktree`, `--shared` or hardlinked objects, so nothing the agent does in the clone can write to the host's repository.
- The clone lives in a named volume belonging to the project. `down -v` deletes it with everything else.
- **After handover, the host never runs Git inside the clone.** Repository config can make Git run commands (for example `core.fsmonitor`), so the clone is treated as untrusted from the moment the agent can write to it.

### Agent container

- Runs as the host user's UID and GID, with `cap_drop: [ALL]` and `no-new-privileges`.
- The only things mounted are the workspace volume, a write-only output directory for the candidate bundle and session transcript, and the read-only project helper directory (`.factory/sandbox` at `/opt/sandcastle`, renamed later if Sandcastle is removed).
- No Docker socket, host home directory, `~/.ssh`, `~/.claude`, `~/.config/gh` or project `.env` is mounted.
- Pi runs with its normal tools: `pi -p --mode json --model <id>` with the ticket prompt, the review feedback from earlier rounds and the configured test command.
- The agent installs dependencies, runs migrations, starts servers and runs the test suite itself. It reaches services by name (`db:3306`, `web:80`). Nothing is published on host ports, so concurrent tickets cannot collide.
- `rm -rf $HOME` inside the container deletes the container's home and, at worst, the ticket's clone. The round fails and the host is unaffected.

### Services

Services come from a project template (see [project templates](#project-templates)). They declare per-container `cpus`, `mem_limit` and `pids_limit`. The agent can reset the database with a normal client over the project network. It cannot add, remove or rebuild containers, because it has no Docker access.

### Handing back the candidate

When Pi exits successfully:

1. The host runs `git bundle create /out/candidate.bundle <start>..HEAD` inside the agent container. The host still runs no Git inside the clone itself.
2. The host verifies the bundle (`git bundle verify`), enforces a size limit, and fetches exactly one ref from it into a host-owned ref under `refs/factory/`.
3. The candidate must descend from the round's starting commit. Tags, other refs, hooks and config from the clone are ignored.
4. The host runs the existing footprint derivation (`approvedFootprint` in `cli/src/batch-footprint.mts`) on the two exact commits.
5. From here the existing flow continues unchanged: gate tests on the proposed merge result, then both reviews.

A bundle is plain data. Whatever the agent puts in it, the host only accepts commits that pass these checks, and nothing else from the implementer's environment reaches the gate or the reviewers.

### Revision rounds

Each revision gets a new project and a new clone starting from the previous candidate, with the review feedback in the prompt. Nothing (database state, caches, running processes) carries over from the previous round's project.

## Gate project

A fresh gate project is created for every gate test run, including a retest after the integration tip moves.

- The host builds the proposed merge result itself and exports it with `git archive` into a new host-owned directory, which is mounted read-only into the gate's containers. If the project's test setup needs to write inside the tree (for example `vendor/` or `node_modules/`), the template copies it into a project volume first.
- The gate uses the same service template as the implementer, with a test-runner container instead of the agent.
- No agent runs in the gate and no model credential is present. The broker is not attached.
- The host records the test command's exit status and a bounded log tail, as `runCheckout` does today.
- `down -v` removes the project when the run finishes, times out or is cancelled.

Because it starts empty and is built only from the merge result, nothing from the implementer's project can make the gate pass.

## Usability project

The usability reviewer from [STRATEGY.md](../../STRATEGY.md#usability-review-informs-without-gating) uses the implementer template on the approved candidate, with Playwright and Chromium in the agent image. It writes screenshots or video to its output directory. **The host posts them to the ticket**, so the reviewer never needs a tracker token. Its outcome never gates a merge.

## Credential broker

### Shape

```
agent container                                  broker container (one per host)
  pi -> pi-claude-subscription relay  ------->   replaces the Authorization header
        ANTHROPIC_BASE_URL=http://broker:8080    with the long-lived token -> api.anthropic.com
```

- The broker holds one long-lived token created once with `claude setup-token` for a Factory-only login. It's stored in an operator-only file outside every checkout and mount, and the broker reads it at start-up.
- Agent containers get `ANTHROPIC_BASE_URL` pointing at the broker and a placeholder `CLAUDE_CODE_OAUTH_TOKEN`. pi-claude-subscription's relay already forwards to `ANTHROPIC_BASE_URL`. The broker swaps the placeholder for the real token on each request.
- **No container holds a usable credential.** An injected agent can use the subscription only through the broker while its project is attached, and has nothing to copy out.
- The token never rotates, so concurrent Factory runs share it without races. Interactive host agents keep their own `~/.claude/.credentials.json` login and are unaffected.
- The broker runs nothing from any project. It's a Compose service with `restart: unless-stopped`; no separate supervisor is needed.

### Creating the broker token

The broker token is a separate credential on the operator's existing Claude account, not a separate account. It shares the subscription's usage limits with interactive sessions. It is Factory-only in that it is a different credential from the host login, so it can be revoked or replaced without logging out host agents. Separate usage limits would need a second Claude account with its own subscription.

The operator runs these steps in a terminal; `setup-token` opens a browser to sign in:

```sh
# Private directory for the token
mkdir -p ~/.config/factory && chmod 700 ~/.config/factory

# Create the token with a throwaway config directory, so the host login in ~/.claude is never touched
CLAUDE_CONFIG_DIR="$(mktemp -d)" claude setup-token

# Save the printed token without it entering shell history: paste, press Enter, then Ctrl-D
(umask 077; cat > ~/.config/factory/claude-oauth-token)
chmod 600 ~/.config/factory/claude-oauth-token
```

The token lasts about a year. Delete the temporary config directory afterwards. Never paste the token into an agent conversation, a ticket or a log; Factory reads the file only to start the broker and never prints it.

If the token leaks, revoke it from the Claude account settings on claude.ai and run `setup-token` again. The exact location of the revocation control has not been checked.

This replaces the current practice of putting `CLAUDE_CODE_OAUTH_TOKEN` in each project's `.factory/.env`: the token lives in one operator-only file, read only by the broker.

### Network attachment

The broker does not share one network with every agent, because agents on the same network could reach each other. Instead the host connects the broker to each implementer or usability project's private network when the project starts (`docker network connect`) and disconnects it at teardown. Gate projects are never connected.

### Rate limits and outages

Every subscription request passes through the broker, so it sees `429` responses and their `retry-after` header directly. It exposes that state, plus its own health, on a status endpoint reachable only from the host.

- If the broker is unreachable when a round starts, the host **holds** the round and charges no attempt.
- If a round fails while the broker reports a subscription limit (rather than a short rate limit that Pi's own retries cover), the host **holds** the ticket until the reported reset time or an operator decision, and charges no attempt. The same applies to the gate and usability stages.
- The extension's API-key fallback (`PI_CLAUDE_SUBSCRIPTION_API_KEY_FALLBACK`) stays off by default.

### Images

Projects using Anthropic models add an image layer with Claude Code and pi-claude-subscription, as the current `agent-pi` layer does. The image contains no credential. A 401 from the extension tells the user to run `claude auth login`; in a Factory container the right message is "replace the Factory broker token", so the extension or Factory's diagnostics should rewrite it.

## Deadlines and limits

There were no recorded Factory runs on the development machine (no `~/.local/state/factory`; every `.factory/logs` and `.factory/diagnostic-sessions` was empty). The defaults below are estimated from 114 interactive host Pi sessions in ticket workspaces (632 turns), counting only active time: gaps longer than 10 minutes between events are treated as the operator being away.

| Active time | p50 | p90 | p95 | p99 | max |
|---|---|---|---|---|---|
| Session | 11 min | 87 min | 176 min | 284 min | 311 min |
| Turn | 2 min | 15 min | 22 min | 52 min | 140 min |

These are a stand-in. Interactive sessions include operator steering and sometimes more than one ticket. Unattended runs also start cold and have to install dependencies and start services.

| Limit | Default | Reasoning |
|---|---|---|
| Implementer round (wall clock) | 4 h | Above the p95 session (176 min) |
| Project maximum for the round limit | 8 h | About 1.6 times the longest session (311 min), for slow stacks |
| Silence watchdog (no Pi JSON event) | 30 min, configurable | Catches a stuck run without killing a long test suite |
| Single model request | 10 min | pi-claude-subscription's existing request timeout |
| Gate project | 60 min, configurable | Replaces the 14-minute limit; covers cold LAMP setup plus a full suite |
| Usability review | 45 min | Not a merge gate, so kept bounded |

With up to three implementation rounds, one ticket can take about 12 hours plus gate runs and reviews in the worst case. Tickets in a batch run in parallel, so an overnight batch still fits.

Outcome accounting:

- Hitting a deadline or the silence watchdog ends the round and **charges** it as a failed implementation attempt.
- A broker outage or subscription limit **holds** without charging (see above).
- The journal records each round's, gate run's and review's actual duration, so the defaults can be reset from real runs after the first batches.

## Teardown

- Every stage ends with `docker compose -p <name> down -v --timeout 10`, including timeouts and cancellation.
- If `down` fails, the host lists containers, networks and volumes by the `com.docker.compose.project=<name>` label and retries once.
- Anything still present after that becomes an operator hold for that ticket, visible in the batch account, with the exact project name. The attempt stays charged. Factory does not try to prove absence beyond this, and does not refund attempts.
- At batch start, the host lists leftover `factory-*` projects from earlier batches and reports them; it removes only projects belonging to batches that are recorded as finished.

## Project templates

Projects provide a Compose template in `.factory/` with placeholders the host fills in (image IDs, volume names, limits). Factory ships starting templates:

| Template | Services |
|---|---|
| `cli` | `agent` only |
| `node` | `agent`, optionally `db` |
| `lamp` | `agent`, `web` (php-fpm + nginx), `db` (MariaDB or MySQL) |

DDEV is not required. Projects that used DDEV for local development convert their stack to a plain Compose template once.

The host validates a template before use and refuses: Docker socket mounts, host bind mounts other than the ones Factory adds, `privileged`, `network_mode: host`, `pid: host`, published ports, added capabilities on the agent service, and services without resource limits. The schema belongs in [project configuration](../project-config.md) when this is implemented.

## What this replaces in the batch path

| Current | Replacement |
|---|---|
| `proposeImplementation`, the JSON request loop, edit validation (`applyProposal` for proposals) and `CHECKOUT_READ` | Start implementer project, run Pi, fetch the candidate bundle |
| `runCheckout` for implementer runs (8 runs, 60 s, no network) | The agent's own shell in its project |
| `runCheckout` for gate tests (14 min, no network, no services) | A fresh gate project per run |
| Provider credential passed to host Pi processes | Broker; agents hold only a placeholder |

The tool-less host reviewers stay as they are.

## Out of scope: the scheduler path

The scheduler runner (`orchestrator/main.mts`, started by `dispatch.sh`, `factory run` and the timer) and self-recovery (`orchestrator/recovery*.mts`, `cli/src/recovery-*.mts`) are not covered. They are legacy under [STRATEGY.md](../../STRATEGY.md#scope) and should be removed in a separate change. That change can also remove most of the container bookkeeping only they need:

- Sandcastle and Factory's byte patch to it (`cli/src/sandcastle-patch.mts`, `cli/src/sandcastle-patch.json`, [sandcastle-patch.md](../sandcastle-patch.md)).
- The hand-built recovery container (`orchestrator/recovery-sandbox.mts`) and its private Git metadata copy.
- Exact-container ownership, confirmed-absence cleanup and the `cleanup-pending` state.
- The cached image readiness probes and their locks (`orchestrator/capabilities.mts`, `cli/src/readiness.mts`), replaced by one browser check inside each project at start-up, and the actual-user filesystem probe (`orchestrator/sandbox-readiness.mts`).

## Strategy alignment

No change to `STRATEGY.md` is needed. Factory still owns sandboxed delivery: every agent and test runs in a container with no host home directory, no Docker socket and no usable credential. The host is still the only writer to the integration branch, the merge gate is unchanged, and execution limits become wall-clock deadlines instead of run counts.

## Unverified before implementation

1. **Placeholder token:** whether Claude Code starts and sends requests with a placeholder `CLAUDE_CODE_OAUTH_TOKEN`, leaving the broker to supply the real one. If the CLI validates the token locally, the broker design needs a workaround.
2. **Proxied `setup-token`:** whether Anthropic accepts a `setup-token` token injected by a proxy with the CLI's other OAuth headers unchanged.
3. **Subscription terms:** whether unattended batch runs on the subscription fit the plan's terms.
4. **OpenAI family:** the current per-run OpenAI bearer token (`--min-expiry 50m`) can expire during a 4-hour round. Either the broker also proxies OpenAI, or the OpenAI family stays on the current path until it does.
5. **Bundle size and footprint limits:** concrete numbers for the candidate bundle limit and the template resource defaults.
6. **Deadlines:** the defaults above are estimates from interactive sessions and need resetting from recorded batch runs.

Items 1 and 2 need a one-time `claude setup-token` login for a Factory-only account and a throwaway container test.
