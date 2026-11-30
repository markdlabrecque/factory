<!-- Current project-root v2 settings and the separate D1-only v3 execution-document schema. -->
# Project settings: `.factory/factory.toml`

The [D1 execution document](#d1-execution-document-version-3) is a separate new Docker
contract, not yet accepted by the installed CLI/project loader. This page distinguishes
that future clean-break schema from the current v2 behavior below; there is no conversion
or fallback between the two execution boundaries.

Supported new projects keep all project data under `.factory`. Shared layout inspection refuses any `.sandcastle` entry, mixed layouts, directory/config symlinks and unknown access before configuration becomes authority. There is no old-layout conversion or fallback. Init may add missing data to an existing safe source-assets-only `.factory` directory; existing commands require a regular, readable `factory.toml` and the usual schema/runtime checks. Historical records and ownership paths are not translated. Global Factory homes, package names and `SANDCASTLE_STATE_DIR` are unchanged.

Repository-owned image and environment examples are [`.factory/Dockerfile`](../.factory/Dockerfile), [`.factory/.env.example`](../.factory/.env.example) and [`.factory/.gitignore`](../.factory/.gitignore). These are source inputs, not an initialized project or a complete provisioned Pi image. Init generates profile-specific data and does not copy the Dockerfile or obsolete workflow code. Review the [setup layers](../skills/factory-setup/SKILL.md#image-layers) before building. The SDK's matching directory behavior is maintained through the [pinned Sandcastle patch](sandcastle-patch.md), not a project configuration option.

New Factory projects use versioned TOML, not edits to Factory implementation files.
`factory init --profile personal|client` creates a commented profile with values from
`--repo`, `--image` and (client) `--host` / `--project-id`. Reference profiles are
[personal](../orchestrator/factory.personal.toml) and [client](../orchestrator/factory.client.toml).
Both profiles explicitly select OpenAI and have empty sandbox setup. Personal uses GitHub, the `merged` done label, one readiness label and `merge.auto = true` (automatic CI observation, not authority to merge a PR). Client uses GitLab, the `Internal QA` done label, both `Ready to do` and `ready-for-agent`, issue type `issue` and manual merging. These profile values are not all schema defaults.

## Inspecting effective settings

Use `factory config explain [--project <name|path>] [--json]` to inspect normalized settings, per-key `explicit` or `default` sources, instruction hashes, warnings and validated runtime identity. An explicitly supplied value is `explicit` even when it equals the default. An omitted optional value is `default`, including when it remains absent rather than receiving a concrete value. Setup command bodies are omitted. The command reads local configuration and runtime files without executing project workflow code, launching processes or changing state. It exits 1 on validation errors.

Project overrides have opaque behavior: configured values do not prove which models or stages custom code uses. Even in Factory mode, explain reports actual policy unknown when the selected policy file differs from the CLI's policy. See [Factory CLI](factory-cli.md#configuration-explanation).

## Authority and validation

The v2 data loader requires `factory.toml` and never imports project code. Missing
or version 1 configuration is unsupported and fails validation. There is no
converter or per-field legacy fallback. Syntax errors identify the file and location
without echoing source text. Runtime, dispatch, analysis, recovery, refresh,
scaffolding and selection use v2. The runtime derives all agent settings from the
selected family's Factory policy. It never imports `config.mts` as a fallback.

Shared entrypoints load this file from the explicit canonical project context, not
from the installed module directory. They require a complete selected runtime and
project-root cwd. Runtime templates and private dependencies stay in the bundle;
`.env`, sandbox helpers and artifacts stay in the project. See the
[execution context contract](execution-context.md) for launcher inputs, leases,
analysis/proof invalidation and the routing boundary.

Unknown keys (including nested keys), duplicate keys/tables, unsupported versions,
wrong types/enums/ranges, empty optional strings and unsupported tracker options
are errors. Arrays contain nonempty strings, but may be empty. No includes,
inheritance, environment interpolation, secret resolution, JavaScript expressions
or selection expression language is provided. TOML uses snake_case.

Credentials remain in `.factory/.env` / the agent's existing auth store. Prompts,
script bodies, Dockerfiles, the machine registry (`projects.json`) and scheduler
files stay separate. Never put secrets in TOML.

### Local input bounds

All configuration readers cap `factory.toml` at 256 KiB before allocation/parsing.
Configuration and instruction readers use canonical regular-file descriptors with
NOFOLLOW/NONBLOCK, identity and stability checks; special files and substituted
FIFOs cannot supply bytes or block a read. Invalid UTF-8 and NUL text refuse.
Across all `[instructions]` lists at most 128 configured paths are permitted
(including duplicates). Each instruction original and scoped correction is at most
256 KiB; each role's deduplicated common-plus-role text, including separators, is
at most 1 MiB. These bounds apply during initial context loading and freshness
validation, before any supervisor collection budget. Overflow refuses without
truncation. The six role snapshots therefore have a finite 6 MiB combined text
ceiling, even when common guidance is repeated across roles.

Ordinary instruction loading still resolves and deduplicates aliases contained
within the checkout. Supervisor collection requests strict original validation:
configured aliases are refused even when their targets are contained and unchanged.
See [execution context](execution-context.md#code-and-project-paths).

## Version 2 schema

`version = 2` is required. Required tables/fields are marked **required**. Defaults
are schema defaults; profiles explicitly override some of them.

| Table/key | Values and default |
| --- | --- |
| `tracker.kind` | **required**, `github` or `gitlab` |
| `tracker.project` | **required**, nonempty tracker project path |
| `tracker.host` | GitHub default `github.com`; **required** GitLab hostname, not URL |
| `tracker.project_id` | **required** positive safe integer on GitLab; rejected on GitHub |
| `agent.family` | `openai` or `anthropic`; default `openai` |
| `workflow.mode` | `factory` or `project`; default `factory` |
| `workflow.directory` | required repository-relative directory in project mode; rejected in factory mode |
| `instructions.common`, `.implementation`, `.verification`, `.analysis`, `.recovery`, `.supervisor`, `.gateReview` | ordered arrays of repository-relative Markdown paths, default `[]` |
| `labels.needs_human` | **required**, workflow human-hold label |
| `labels.done` | **required**, post-merge stage label |
| `selection.milestone` | omitted: any milestone; also scopes graph catalogue |
| `selection.assignee` | omitted: any assignee; `@me` uses tracker identity |
| `selection.author` | omitted: any author |
| `selection.search` | omitted: unrestricted; tracker-native search, not a local expression |
| `selection.exclude_assignees` | `[]`; any matching assignee vetoes, including multi-assignee tickets and `@me` |
| `selection.issue_type` | GitLab only, `issue`, `incident`, `test_case`; omitted: unrestricted (client explicitly uses `issue`) |
| `selection.confidential` | GitLab only, boolean; omitted: both. **false means non-confidential only**, true means confidential only |
| `selection.labels.all` | `["ready-for-agent"]`; all required; `[]` disables this axis |
| `selection.labels.none` | `["blocked", "needs-human", "wontfix"]`; any vetoes; `[]` disables this axis |
| `selection.order.by` | `created`; both trackers: `created`, `updated`, `popularity`. GitLab additionally: `priority`, `due_date`, `relative_position`, `label_priority`, `milestone_due`, `weight` |
| `selection.order.direction` | `asc`; `asc` or `desc` |
| `work.units` | `subtasks`; `issues` or `subtasks` |
| `dispatch.max_concurrent` | `3`, positive safe integer |
| `dispatch.stagger_seconds` | `20`, nonnegative finite number |
| `merge.auto` | `false`, boolean |
| `merge.method` | `squash`; `merge`, `squash`, `rebase` |
| `merge.required_checks` | `[]`, exact check/job names |
| `recovery.triage` | `false`, boolean; opt in to triage before an automatic recovery attempt |
| `graph.max_analyses_per_pass` | `5`, positive safe integer |
| `graph.analysis_timeout_minutes` | `10`, positive finite number |
| `graph.conflict_ignore` | `[]`, existing footprint-ignore paths |
| `graph.prune_after_days` | `30`, positive finite number |
| `ci.batch_test_argv`, `ci.batch_test_paths` | Optional together for original workflows; required for prospective batch tests. Nonempty argv (no implicit shell) and literal repository-relative test files/directories. Use the host's pinned configuration, not a candidate-supplied command. |
| `ci.wait_minutes` | `30`, positive finite number |
| `ci.no_pipeline_minutes` | `5`, positive finite number |
| `sandbox.image` | **required**, nonempty image name |
| `sandbox.setup` | `[]`, ordered array of step tables (normally written `[[sandbox.setup]]`) |
| `sandbox.setup[].command` | **required**, nonempty command string |
| `sandbox.setup[].timeout_ms` | optional positive safe integer; omit to retain sandbox's own timeout |
| `sandbox.setup[].sudo` | `false`, boolean |

Every eligibility filter combines with **AND**. Any excluded label or parent
assignee vetoes. Ordering only changes priority, never eligibility. GitHub rejects
GitLab-only fields/order choices rather than ignoring them. GitLab's false
confidentiality filter uses reliable returned facts over every page; missing facts
fail the read. GitLab paginates all selection results; GitHub's 1,000-result Search
boundary fails with unknown rather than implying deselection. Retained assessments
and queued-card hiding keep their existing failure-safe behavior.

If `labels.needs_human` is not in `selection.labels.none`, validation returns an
actionable warning; it does **not** silently add it. Readiness and exclusion labels
have no second authority under `[labels]`.

## Complete examples

These are complete v2 configurations. The first uses the GitHub personal profile's distinguishing settings and OpenAI. Omitted fields use schema defaults. Replace the project and image with your own values.

```toml
version = 2
[tracker]
kind = "github"
project = "owner/repo"
[agent]
family = "openai"
[labels]
needs_human = "needs-human"
done = "merged"
[merge]
auto = true
[sandbox]
image = "sandcastle-personal"
```

This example uses GitLab client selection and Anthropic. Choosing a model family is independent of tracker choice. The host and project ID are examples, not live project details.

```toml
version = 2
[tracker]
kind = "gitlab"
project = "group/project"
host = "git.example.com"
project_id = 42
[agent]
family = "anthropic"
[labels]
needs_human = "needs-human"
done = "Internal QA"
[selection]
issue_type = "issue"
[selection.labels]
all = ["Ready to do", "ready-for-agent"]
[sandbox]
image = "sandcastle-client"
```

## Factory model policy and ticket tiers

In the standard Factory workflow, `model-policy.mts` owns the model mapping. Both families use Pi with high thinking, including host analysis and sandbox roles. Anthropic's Pi subscription provider may invoke Claude Code internally; it is not a selectable direct Claude Code agent.

| Family | Small | Mid | Large |
| --- | --- | --- | --- |
| `openai` | `openai/gpt-6-luna` | `openai/gpt-6.1-terra` | `openai/gpt-6.1-sol` |
| `anthropic` | `pi-claude-subscription/claude-haiku-5-5` | `pi-claude-subscription/claude-sonnet-5-5` | `pi-claude-subscription/claude-opus-5-5` |

Implementation uses the ticket tier, analysis and supervisor diagnosis use Mid, and verification, recovery and independent gate review use Large. The new fixed model roles are `supervisor` and `gateReview`; neither inherits a ticket tier or permits fallback/escalation. Put a standalone `**Model tier:** small`, `mid` or `large` in the current unit's description. Plain `Model tier: mid` also works. Values are case-insensitive; repeated identical tiers are accepted. Omission selects Mid. Empty, unsupported or conflicting tiers are rejected. Standalone legacy `Model:` and `Pi model:` fields are rejected even when their value is an exact model ID or a valid tier appears elsewhere. Prose, code blocks, indented code, blockquotes, HTML comments, tracker comments, parent descriptions and labels do not select a tier.

Old TOML keys `agent.provider`, `agent.model`, `agent.thinking`, `agent.model_aliases` and `graph.model` are rejected, not translated. There are no per-role family or model settings. The current description's
resolution includes family, tier, source, model, description revision and policy
identity. Normal startup freezes this as `modelChoice` alongside `implementationModel`
in the run record. Later refreshes change current assessments, not that attempt.
Delivery proofs bind the model-policy and resolver files, so policy drift requires
fresh verification.

## Advisory host policy source foundation

Project TOML is not host spending authority. The separate, host-owned
`Paths.config/supervisor.json` has this strict version-1 shape (illustrative
ceilings, not defaults or authorization to provision/activate):

```json
{
  "version": 1,
  "enabled": true,
  "profile": "b57ec2aeb364f69a70a3b0ef85f469b705c27eca0e6c46cdec23686eb5d97587",
  "capacity": 1,
  "cumulative": { "tokens": 10000000, "cost": 100000000, "calls": 10 }
}
```

`cost` is integer **micro-USD**, not dollars. All ceilings must be finite positive
safe integers, capacity must be one, and the profile must match the shipped fixed
OpenAI advisory contract. Missing/disabled/unsupported/unknown-field/malformed
policy holds; there is no unlimited default or reset interval. Existing project
and diagnosis role ceilings must independently fit the complete 1,054,096-token /
5,808,792-micro-USD reservation **for the API-key profile shown above**. Required
review configuration stays unchanged; no review calls are consumed by diagnosis.
Cumulative history includes legacy and uncertain reservations, never only measured
actual usage. Increasing a ceiling cannot clear spent resources, stop or human/denial holds.

For explicit `--auth pi-login`, the host instead selects subscription profile
`0b7aba594431e7177b998d11e40c6f14c41ec778db583e110129813b990e5310`.
The JSON schema and positive finite cumulative ceilings stay the same; selection
mismatch refuses before auth. This owner-approved route reserves a **1,054,096-token
admission target and zero API monetary debit**, not an API-price-derived exposure
reservation. Its 4,096 output-token target is local/post-response best-effort, not
a guaranteed remote ceiling. Known actual token usage above the reservation
increases cumulative charge; smaller actual usage does not refund it. Legacy USD
ceilings and historical API debits remain compatibility/accounting guards, not
subscription prices or permission to erase prior spend. Missing usage/cleanup
retains the full admission charge and ownership. See the
[subscription contract](design/supervisor-provider-contract.md#owner-approved-subscription-profile).
No project TOML auth/profile/endpoint override is introduced.

The source loader requires a canonical private owner-owned directory/file outside
all known agent/project mounts and refuses links or read uncertainty without
rewriting anything. No command provisions this policy or activates a paid host
through it yet. See the [journal authorization contract](supervisor.md#advisory-grants-finite-host-policy-and-one-use-send-permission)
and [operator boundary](factory-cli.md#advisory-host-policy-foundation).

## Optional recovery triage

Recovery triage is off by default. To opt in, set `triage = true` under
`[recovery]`. This changes automatic recovery: Factory checks why a run stopped
before spending a repair attempt. If triage escalates instead of recommending a
repair, Factory posts a ticket comment and adds the `labels.needs_human` label
without spending an attempt.

Adding `recovery.triage` to the schema changes the frozen settings identity even
for projects that leave it off. After updating Factory, saved execution analysis
is refreshed once per project.

## Optional supervisor policy

Omission is `{ enabled: false }`; it adds no model calls or scheduler. Logical observation is free of paid diagnosis. `enabled = true` is only a policy prerequisite, **not action mode** or permission to start a worker. Mode belongs to explicit operator state, never ticket readiness or TOML. Disabled/unregistered projects and stopped mode cannot admit paid diagnosis/review. Observe can receive diagnosis proposals only, with profile-specific admission/accounting (hard remote bounds for API-key, explicitly approved best-effort targets for subscription); it cannot admit reviews or actions. The [supervisor contract](supervisor.md#configuration-model-and-paid-call-foundation) retains the notification/reviewer/application blockers.

This is an optional fragment for an otherwise complete configuration, not recommended production budgets:

```toml
[supervisor]
enabled = true
max_tokens = 100000
max_cost_usd = 10
max_calls = 10
[supervisor.diagnosis]
max_tokens = 60000
max_cost_usd = 6
max_calls = 6
timeout_seconds = 600
[supervisor.review]
max_tokens = 40000
max_cost_usd = 4
max_calls = 4
timeout_seconds = 600
```

Enabling policy or providing any limit requires **all** project/diagnosis/review token, cost and call limits. Tokens/calls are positive safe integers; cost is positive finite USD. Each role's limits must not exceed project limits. These are cumulative ceilings, not per-call allowances or rolling windows: settled usage plus outstanding worst-case reservations count against both project and role budgets, without an automatic reset. Omitted policy has no implicit paid allowance. Each role's `timeout_seconds` defaults to 600, is a positive safe integer and may only lower that ceiling. Two diagnoses per unchanged incident and one active project decision are nonconfigurable upper bounds. The project call cap is an additional total across incidents and roles.

For the API-key profile, unknown pricing, incomplete/unrecorded usage, failed accounting, missing global budget/capacity admission, or an unbounded/unreserved provider request holds new paid work. The explicit [diagnosis worker](supervisor.md#bounded-diagnosis-and-retained-memory) reserves all input/output tokens and worst-case provider charges atomically before spawning, enforces the fixed timeout and retains reservations on unknown completion. Without a demonstrated all-in provider enforcement/accounting adapter it holds paid work; a process timeout or stdout cap is not a token/cost ceiling. The explicitly selected subscription profile above is the owner-approved exception to API pricing/remote-bound prerequisites, not to known usage, reservation, capacity or ownership requirements. Mode/restart/model activity never renew budgets. This policy helper provides necessary checks, not the journal or global admission owner.

Unknown supervisor keys (including `mode`, exact `model`, `provider`, fallback or escalation selectors) are rejected with secret-safe schema errors. Config does not clear denial, authorize Factory-wide changes or replace independent verification.

## Additive instructions

Instruction paths are repository-relative Markdown files. Paths cannot be absolute, use backslashes or contain `..`. Each resolved component must stay inside the checkout; missing files, directories, escaping links and secret-path aliases fail closed. For each role, Factory reads common files in order, then that role's files in order, deduplicating canonical paths at their first occurrence. Literal text and hashes are frozen for the invocation. Editing an instruction requires fresh analysis or proof authority; an active snapshot retains its original text.

These instructions add to Factory's templates. They do not override host proof, admission, verification, delivery or recovery gates. Review their contents as trusted project instructions.

The following is a fragment to add to an otherwise complete configuration. The files must exist in the checkout:

```toml
[instructions]
common = ["docs/agent-common.md"]
implementation = ["docs/agent-implementation.md"]
verification = []
analysis = []
recovery = []
supervisor = []
gateReview = []
```

## Workflow selection

`workflow.mode` defaults to `factory`, using the installed runtime. In `project` mode, `workflow.directory` is required and names an existing repository-contained directory. It is forbidden in Factory mode. This fragment selects a complete project override, not individual replacement files:

```toml
[workflow]
mode = "project"
directory = ".factory/workflow"
```

Workflow selection validates the complete versioned runtime inventory, source hashes and private dependencies. The inventory is defined in `cli/src/runtime-assets.mts`. Broken overrides never fall back to installed code, and copied local main/dispatch files never select an override implicitly. Project-mode recovery review binds the selected source and dependency identity. A valid manifest establishes identity and integrity, not that custom code is safe or follows Factory's gates. Custom workflow behavior is opaque and must be reviewed by its owner. See [workflow selection and manifest maintenance](execution-context.md#workflow-selection).

Selected parents with children confer eligibility on open children without requiring
child readiness labels. Child exclusion labels still veto. Parents with all children
closed are advanced by normal dispatch, not launched. Without children an issue is
a work unit. `--whole-issues` overrides `work.units` for that invocation.

`dispatch.max_concurrent` is checked against **all active runs and reservations on
the shared board**, not a redesigned per-project/global split. Atomic admission,
manual-start exceptions and launch pacing are unchanged. `--max N` overrides the
cap with a positive safe integer; the CLI rejects unsafe integers before shell
preflight. Dispatch logs the cap/work override sources.

For built-in PR/MR delivery, `merge.auto` selects automatic CI observation, not an automatic merge. Neither tracker can condition its merge operation on the target ref, so a green open request is held for an operator regardless of `merge.method`. Batch publication uses the exact owned Git ref instead. An exact required check/job must pass, not skip. An empty required list retains the all-checks gate. Missing/pending CI parks the open PR/MR; existing GitHub failed-CI
behavior is unchanged.

### Startup commands and quoting

Commands remain trusted project code, run **inside the sandbox**, in order; TOML
is not a security boundary. Prefer calling reviewed scripts rather than embedding
script bodies. Remove an explicit `setup = []` before adding step tables:

This is a sandbox fragment, not a complete configuration:

```toml
[sandbox]
image = "sandcastle-example"

[[sandbox.setup]]
command = 'start-web.sh /home/agent/workspace/web'
sudo = true

[[sandbox.setup]]
command = '/opt/sandcastle/bootstrap-site.sh'
timeout_ms = 600000
```

Single-quoted TOML literal strings need no backslash escaping. Double-quoted basic
strings use TOML escapes. For multiline commands use triple-single-quoted literal
strings or triple-double-quoted basic strings. Do not put credentials in commands.
The host parser never evaluates the strings or interpolates environment variables;
the sandbox's shell interprets them only at normal startup.

## Parser maintenance

The pinned published **smol-toml 1.9.1** ESM parser is vendored, unmodified, under
`orchestrator/vendor/smol-toml/` with its BSD-3-Clause license, package scope and
[upstream/update notes](../orchestrator/vendor/smol-toml/UPSTREAM.md). It ships in the Factory runtime, installed apps and standalone Board copies, not new project scaffolds. `.gitattributes` exempts
these generated JS files from trailing-space checks to preserve upstream bytes.
Updating it requires review
of the published archive and coordinated replacement of all ESM modules/license,
then parser, bootstrap, copied-install and full fixture tests. Never replace it
with an unresolved project npm import: validation precedes npm bootstrap.

## D1 execution document (version 3)

[`parseDockerExecutionToml`](../orchestrator/docker-contract.mts) defines the new,
**execution-only** contract. Its standalone example and executable image/storage proof are
in [Docker execution](docker-execution.md#new-execution-document-schema). D1 does not
replace today's project loader, init profiles or `factory config explain`; do not install
this partial document as a working project file. Full integration/removal is D5, not a
legacy mode in the new executor. Useful tracker/instruction/delivery settings have not yet
been composed into a complete new project schema.

Only root `version = 3` and `[execution]` are accepted. `execution.image` is required and
names an operator-provisioned local image; launch resolves it to one immutable `sha256:` ID,
never builds/pulls or follows a changed tag. `[execution.agent]` and `[execution.test]` are
optional budget tables. No `sandbox`, `setup`, environment interpolation, script hooks,
unknown fields, version conversion or per-field fallback is accepted. Text is capped at
256 KiB; parse errors do not echo source. Do not put credentials here.

| Budget key | Agent default / built-in ceiling | Test default / built-in ceiling |
| --- | --- | --- |
| `cpus` | 2 / 4 | 1 / 4 |
| `memory_mib` | 4,096 / 8,192 | 2,048 / 8,192 |
| `pids` | 256 / 512 | 256 / 512 |
| `wall_seconds` | 900 / 1,800 per role | 840 / 1,800 per command |
| `workspace_mib` | 4,096 / 16,384 | 2,048 / 16,384 |
| `output_mib` | 4 / 16 per execution | 4 / 16 per execution |
| `export_mib` | 16 / 64 | rejected; not applicable |
| `changed_paths` | 1,000 / 10,000 | rejected; not applicable |

These are operating limits, **not performance measurements or promised usable tmpfs
capacity**. The real default-resource preflight and bounded storage evidence are in the
[D1 reference](docker-execution.md#proven-retained-storage-and-all-write-accounting).
Workspace byte/inode caps and RAM caps are independent: an execution may OOM before filling
a tmpfs. Full 16 GiB workspace exhaustion under the 8 GiB process-memory ceiling was not
run or claimed. No paid-provider/session performance has been measured.

`resolveDockerBudgets` is the single effective-settings resolver for the new contract.
Trusted host ceilings are programmatic D1 inputs; **no new host config file/CLI flag is
implemented here**. They may lower but never raise built-in ceilings. Omitted defaults
clamp downward to the host ceiling; explicit project values above it refuse rather than
silently clamp. CPU is finite and at least 0.1; other values are positive safe integers.
A retained session additionally needs more than 64 MiB RAM and eight PIDs to accommodate
its accounted anchor. Invalid/unknown/obsolete fields refuse. Projects cannot change
rootfs, capabilities, network/credential policy, UID/entrypoint rules, services, storage
mechanism or any other isolation field.

The anchor is charged within the role's CPU/RAM/PID budget, not an unbudgeted second
session. Separate conservative retained-storage RAM reservations are visible in the typed
specification; D2 admission/capacity wiring is still required. Captured output overflow
marks truncation and lost required evidence holds. Candidate export overflow rejects the
whole candidate, never truncates it. Test argv, runtime/input/image/policy digests and
effective settings bind the execution identity. Token/cost budgets remain separate: a
local wall timeout cannot bound remote provider charges.
