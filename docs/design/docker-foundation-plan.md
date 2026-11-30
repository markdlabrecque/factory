# Factory-owned Docker foundation implementation plan

Status: approved implementation baseline. The operator approved the consolidated plan, including the proposed defaults, new TOML schema and implementation milestones, following the design interview. D1 is the first implementation milestone. Paid provider checks, remote publication, deployment and destructive cleanup require their respective explicit approvals.

## Goal

Replace Sandcastle with a focused Factory-owned Docker execution component for explicit batches. Agents themselves work inside containers; Factory retains admission, exact-candidate verification and publication authority. Deliver an installed batch path with honest interruption/cleanup semantics, not another workflow engine.

Architectural decisions:

- [Own the Docker execution boundary without Sandcastle compatibility](../adr/0001-factory-owned-docker-execution.md).
- [Agents must work inside containers](../adr/0002-agents-work-inside-containers.md).

## Settled scope

1. No backward compatibility: no old executor, adapter, fallback, old configuration/evidence conversion or transparent session resume. Do not mutate historical bundles or delete user work as a side effect of removal.
2. Linux Docker hosts first. macOS, service containers and Compose are deferred.
3. Projects supply their Dockerfiles and prebuilt local images. Factory validates and pins exact image IDs; it neither builds nor pulls images.
4. One bounded container per agent role session, retaining edits/tool state across calls. Fresh containers for authoritative test commands; no cross-role or cross-ticket reuse.
5. All agents run inside containers, including batch analysis. Remaining non-batch recovery/supervisor agent paths must use this boundary or explicitly refuse execution. Their full integration is not required here; host fallback is forbidden.
6. Use native Pi filesystem/shell tools inside agent containers. Do not preserve the batch path's tool-less host-mediated protocol. Host metadata, tracker operations, lifecycle, verification and publication remain host-controlled.
7. Agent internet access supports provider calls, research, documentation and dependency downloads. Authoritative tests are network-disabled. General egress can exfiltrate container-accessible data; filesystem isolation does not prevent that.
8. Images are operator-trusted. Enforce Docker isolation, without claiming protection against hostile images or kernel exploits.
9. Supply only the selected provider's required credential. No host auth-store mounts, unrelated dotenv keys or tracker credentials. Agent/project processes may read and exfiltrate that credential; the operator accepts this exposure. A credential broker is deferred.
10. Support the existing OpenAI and Anthropic families. Missing image/provider provisioning blocks; never silently switch family. Credentials are not baked into images.
11. Implementation command output may become candidate changes through validated extraction of additions, edits and deletions. Credentials, sessions and execution artifacts are not candidate inputs.
12. Stop all implementer processes before extracting/sealing the candidate. Reject unsafe/unsupported/oversized exports instead of silently dropping proposed changes. Reviews/tests bind to the sealed candidate.
13. Each reviewer gets fresh read-only candidate/base inputs and private writable scratch space, with no access to other role sessions. Reviewer scratch changes cannot become candidate changes or authoritative test evidence.
14. After host death/lost control: stop, reconcile, preserve recoverable work/evidence and require an explicit fresh attempt. Never admit replacement work while the old execution may still run.
15. Cleanup uncertainty retains execution ownership and its capacity reservation. Other projects/available capacity may continue. No age-based global cleanup or broad Docker prune.
16. Exact image identities stay fixed throughout an attempt. A dependency change requiring a new image means explicit resubmission under a fresh attempt and fresh required reviews/tests, not silent evidence rebinding.
17. Projects may select resource/time budgets within host ceilings. Projects cannot override isolation policy.
18. Remove sandbox.setup hooks, including root/sudo setup. Reject old hook configuration without conversion or silent ignore. Normal non-root session commands remain allowed.
19. YAML-defined stages and no-mistakes integration are separate future work. Current TypeScript stage orchestration remains; existing batch review/publication rules are not relaxed.
20. Verification combines ordinary stub/offline tests, real Linux Docker acceptance and separately approved live smoke checks for both families before an end-to-end readiness claim. No automatic merge/deployment.

## Responsibility boundary

```text
Host coordinator: admission, durable custody, frozen inputs, tracker operations
  |
  +-- Analysis container: bounded inputs, Pi, private session, no publication authority
  +-- Implementer container: Pi/native tools, writable isolated checkout, internet
  |      stop every process -> validate export -> seal exact candidate
  +-- Independent review containers: Pi, read-only base/candidate, private scratch
  +-- Fresh test container: exact candidate, no network/provider credentials
  |
  +-- Host gate: bind observations/independent approvals to exact inputs
  +-- Existing batch delivery: revalidate prospective integration, publish/handoff
```

No agent gets the Docker socket, host common Git directory, tracker credential, host agent directory or unrestricted host filesystem mount. No host-side execution of project setup/scripts during materialization or export. Image entrypoint, inherited environment, user and working-directory defaults are not silently trusted as execution policy: Factory explicitly launches its approved role entrypoint and checks effective settings.

The image must provide Pi and the selected provider integration for agent roles, plus documented project tooling. This is an executable image capability contract, checked as the effective unprivileged user without invoking a paid provider. A project requiring an absent dependency or unsupported service topology holds with an actionable reason.

## Component shape and identities

Use a small internal module set rather than a public general-purpose SDK. Proposed responsibilities, not mandatory filenames:

- Execution specification/policy validation and role profiles.
- Bounded Docker process adapter with injectable external boundary.
- Durable execution/resource custody and exact-owner reconciliation.
- Workspace materialization and validated candidate/artifact extraction.
- Pi process/session transport and structured role result handling.

Keep integration in existing batch/admission owners; do not add a second scheduler, admission registry or proof authority. Reuse suitable ownership primitives, not their legacy continuation semantics.

Bind durable intent before any resource creation to the project, batch/ticket/run/attempt, role, runtime/dependency digest, exact image, base/candidate/requirements and policy. Record each observed exact container/storage identity. Names/labels discover candidates; matches must be verified against the complete private ownership binding before control or deletion. A label alone is not authority.

Command completion and resource cleanup are independent facts. Distinguish known exit, timeout, cancellation, transport loss and unknown completion. Neither CLI success, a text marker nor an agent's final message is sufficient by itself to grant approval or prove cleanup. Candidate code and role output are untrusted inputs. Structured output is validated and bound to the host invocation; forged/malformed output holds.

Changes to executor, image, policy, requirements, candidate or prospective integrated commit invalidate affected evidence. Runtime inventory and evidence hashing must cover all new execution assets rather than retain the current fixed transport-file list.

## Workspace and data contract

Before implementing role integration, prove these properties on the supported local Linux Docker endpoint:

- An execution-private writable workspace survives termination of all implementer processes until the host finishes validated extraction.
- Candidate collection does not restart project processes or trust a project-supplied exporter.
- Workspace/session/credential/artifact locations are separate. Private Docker-managed resources have durable ownership and cleanup, not anonymous leftovers.
- Workspace storage is bounded by an actually supported mechanism. Docker CPU/memory flags do not establish disk quotas. Do not promise a generic volume quota without proving it on the selected storage mechanism.
- Candidate source is materialized from pinned host-provided objects without host Git metadata, credentials, hooks, global config or submodule/network auto-fetch.
- Validate paths, entry types, modes, lengths, counts and cumulative sizes before host writes. Reject traversal, escaping links and special entries. Never recursively unpack an unchecked project-controlled archive into host state.
- Define an explicit candidate path policy that retains legitimate project content (including approved tracked configuration). A generic `.factory` or dotfile exclusion must not silently discard real source changes. Internal runtime data is outside the exported checkout.
- Derive the candidate tree from validated files, not the agent's mutable Git index/history/config. Agent commits have no publication authority.
- Reviewer base/candidate inputs remain read-only. Tests receive a disposable writable copy where tooling requires it; they cannot change the sealed candidate or host proof.

Initially reject unsupported symlink/submodule/special-entry exports with a diagnostic rather than attempt unsafe compatibility. The image/preflight documentation must explain unsupported repository features before launch.

Artifacts use a separately bounded data-only interface; never execute them on the host. Provider credentials must not be deliberately logged/exported; filtering/redaction is defense in depth, not a guarantee against malicious disclosure. Session evidence can include project-sensitive text and needs private permissions and bounded retention.

## Lifecycle

1. Validate configuration/image capabilities, select immutable inputs and acquire existing admission/runtime authority.
2. Durably publish creation intent, then create private resources with non-reusable ownership identities.
3. Inspect exact resources and isolation before starting the role.
4. Run bounded role sessions with private histories; observe exit and outputs.
5. For implementation, terminate all writers, then extract/validate/seal. A timeout/crash is not a completed candidate.
6. Run independent reviews and fresh offline tests against the exact required inputs. Gate failures follow existing bounded rework policy using fresh role containers; no cross-attempt transparent resume.
7. Confirm exact cleanup/absence for containers and storage before releasing their authority. Cleanup hold cannot be masked by a passing command or approval.
8. Publish only through the existing host batch gate, including prospective integration revalidation; keep branch-handoff semantics.

At restart, inventory the durable intent and inspect exact resources. Handle lost create responses, pending intent without recorded ID, daemon unavailability, identity mismatch, attach loss, interrupted extraction and lost removal acknowledgement. Reconciliation stops/reclaims authenticated owned resources; it never replays a role or fabricates test success. Multiple reconcilers must not control one execution concurrently.

Preserving work on failure does not imply preserving credentials or a running process. If resource state cannot be established, retain custody and report uncertainty. A newer state format or old unrecognized record is rejected/held, never migrated automatically.

## Configuration and initial limits — approved baseline

Keep TOML, with a deliberate new schema version for this clean break. Retain useful non-execution settings only where their meaning remains accurate. Define typed role budget fields; remove sandbox.setup. Reject obsolete keys/versions and unsupported old execution evidence. No legacy parser branch or automatic conversion.

Proposed initial defaults and built-in ceilings (host configuration can lower ceilings):

| Resource | Agent default / ceiling | Test default / ceiling |
| --- | --- | --- |
| CPU | 2 / 4 CPUs | 1 / 4 CPUs |
| Memory | 4 / 8 GiB | 2 / 8 GiB |
| PIDs | 256 / 512 | 256 / 512 |
| Wall time | 15 / 30 minutes per role | 14 / 30 minutes per command |
| Workspace storage | 4 / 16 GiB | 2 / 16 GiB |
| Captured output | 4 / 16 MiB per execution | 4 / 16 MiB per execution |
| Candidate export | 16 / 64 MiB; 1,000 / 10,000 changed paths | Not applicable |

These values are approved initial operating defaults, not performance measurements. The workspace mechanism and role/provider subprocess overhead must pass feasibility acceptance before adopting them. Limits cover aggregate process trees and concurrent resources rather than just one CLI child. Provider token/cost limits are distinct from wall time and output bounds; retain applicable existing host budget rules and do not claim a Docker timeout bounds remote billing.

Output beyond its limit must be explicitly marked truncated; loss of required structured evidence holds. Candidate size limits reject the export rather than silently truncate. All invocations and CLI inspection share one effective-settings resolver and show the same chosen limits.

## Implementation work packages

### D1 — Execution contract, image contract and storage feasibility

- Specify typed role specs, result/cleanup states, identity/policy binding and non-overridable isolation.
- Define the image capability contract and new TOML budget schema.
- Prove stop-before-export with bounded retained storage using an approved existing local image; no pull/build/provisioning without separate approval.
- Specify validated export format and unsupported repository entries.

Done: executable feasibility evidence plus unit-level contract checks; no unproved workspace survival/quota assumptions. If blocked by available images/storage, report the blocker before downstream implementation.

### D2 — Owned Docker lifecycle and reconciliation

- Extract useful create/inspect/start/stop/remove mechanics from batch-checkout.mts, not its process-local-only custody.
- Implement durable intent for containers and storage, exact identity checks, cancellation, capacity holds and explicit reconciliation.
- Integrate existing admission/runtime owners; remove incompatible continuation behavior from the new path.

Done: deterministic crash-window tests and real Docker lifecycle acceptance demonstrate safe cleanup, foreign-resource preservation and truthful unknown states.

### D3 — In-container Pi roles and candidate sealing

- Implement image-native Pi/provider invocation, minimal credential handoff, explicit environment and structured session/result capture.
- Containerize batch analysis and implementation. Native tools operate only inside the role's bounded filesystem view.
- Materialize isolated candidates; stop implementer writers; validate additions/edits/deletions and seal the host-derived candidate.

Done: stub-provider behavior proves actual in-container tool edits/generator output and rejection cases. No host agent execution is used to satisfy batch readiness.

### D4 — Independent reviews, offline tests and batch evidence

- Fresh read-only review inputs and separate private role histories.
- Fresh offline exact-candidate tests without provider credentials, using pre-provisioned image dependencies.
- Bind host proof/evidence to candidate, integrated tip, image/runtime/policy and independent approvals.
- Preserve existing review/test refusal, bounded rework and non-duplicated branch delivery.

Done: synthetic batch produces a handoff only with all required gates; changed inputs, cleanup uncertainty or unknown results hold.

### D5 — Clean-break integration and Sandcastle removal

- Remove SDK dependency/lock entries, layout patch/preparation, CLI build-image usage and obsolete execution entrypoints.
- Remove setup hooks and old schema/evidence compatibility; explicitly refuse non-containerized agent paths.
- Update runtime inventory, context/config-read/dispatch/image readiness and copied-install behavior. Do not alter immutable old bundles to make them compatible.
- Inventory complete project overrides: no automatic rewrite or promise of old SDK compatibility. Overrides cannot serve as a supported host-agent fallback; supported launch validation must enforce or refuse that path.
- New installed commands cannot implicitly select old runtime/state; incompatible state holds with clear reset/export guidance and no automatic deletion.

Done: supported copied-install batch path has no Sandcastle dependency; old configurations/modes refuse before any agent/process side effect. User data remains untouched.

### D6 — Acceptance, documentation and operator handoff

- Run commit-tier unit/integration suites, documentation checks and separate real Linux Docker acceptance.
- Obtain explicit approval/auth for live OpenAI and Anthropic smoke checks; otherwise record NOT RUN and do not claim end-to-end readiness.
- Provide commit identities, tested Docker/image/runtime identities, results, remaining holds and release instructions. No automatic merge/deployment.

Dependency order: D1 -> D2 -> D3 -> D4 -> D5 -> D6. Earlier packages carry their own focused tests/docs; D6 is not the first time behavior is checked. Do not combine this with YAML or no-mistakes work.

## Verification strategy

Follow the writing-tests skill. Prefer plain unit tests, one focused integration boundary at a time, then a small separate end-to-end acceptance set. No source-string/AST tests standing in for execution behavior. Expected results come from the contracts above, not duplicated implementation logic.

- Unit: specification validation, policy/identity binding, journal transitions, independent outcome/cleanup classification, export validation and evidence invalidation.
- Boundary integration: private durable state, Docker process responses, cancellation, concurrent reconciliation and admission/custody wiring. Inject lost responses at specific durable boundaries without sleeping.
- Copied-install integration: actual public CLI/runtime selection with disposable project/home and stub provider/tracker processes; exercise image/user contract and new config refusals.
- Real Linux Docker acceptance: effective non-root policy; no host sentinel/socket/credential exposure; agent network enabled versus offline tests; role separation/read-only review; generators/deletions in candidate export; process-tree stop before extraction; crash after create and before registration; lost attach/removal acknowledgements; storage limits; no owned resource leaks after proven cleanup; foreign resource survives reconciliation.
- Synthetic batch journey: failed tests or either review blocks; bounded rework yields a new sealed candidate; moving integration tip forces revalidation; interruption does not duplicate delivery; historical branch handoff remains accurate.
- Live development-only smoke: both families run in containers with approved auth; agent performs a small file/tool change and research request; reviewer independence and offline test result are observed. No real tracker mutation is needed for this smoke. Report observed usage without treating local timeouts as remote-spend ceilings.

Unit/integration tests run on commits. Real lifecycle/end-to-end acceptance is an explicit pre-release gate and configured PR/nightly coverage where its environment is available, not repeated on every edit. Any failed end-to-end case gets a cheaper regression reproduction where feasible. No paid live LLM tests in ordinary CI.

## Documentation footprint

During implementation update claims where they change, not every document indiscriminately:

- docs/docker-execution.md (new): authoritative executor, image, security, lifecycle and acceptance contract; add navigation from operator docs.
- docs/factory-cli.md: batch launch/holds, reconciliation and removed commands.
- docs/project-config.md: new schema, image settings, budgets and hook removal.
- skills/factory-setup/SKILL.md and Pi/image setup layer: prebuilt image/provider provisioning without SDK.
- docs/GLOSSARY.md and docs/domain-model.md: role/candidate authority and removal of obsolete workflow claims.
- TESTING.md: tiered commands and real Docker/live-provider gates.
- docs/sandcastle-patch.md: retire obsolete active instructions; do not leave an apparent required preparation step.
- orchestrator/ADAPTING.md and README.md only where removed APIs/setup/entrypoints make their current instructions inaccurate.

Touched source responsibility comments must describe the new behavior. New runtime files must be in the immutable inventory and evidence identity. Tests/docs/config files receive the same footprint/conflict protection as source.

## Cutover and delivery conditions

Before release, read-only inventory active processes, schedules, containers/storage, claims and saved user work. Do not assume lack of current builds proves absence of outstanding custody. Stop automatic launch during explicit cutover; do not mutate services/registry/schedules without approval. Keep incompatible old artifacts inert rather than convert them. Provide explicit fresh-state instructions; deletion is a separate authorized action.

The operator approved this plan as the implementation baseline. Paid provider checks, remote publication, deployment and destructive cleanup follow their respective authorization boundaries. This planning session has changed documentation only.

## Decision record

Q1–Q3: Linux, single-activity environments without services, prebuilt local images.
Q4: host Pi rejected; all agents must be containerized. Agent sessions refine the original per-command lifetime assumption.
Q5: superseded by Q8. Q6: settled by Q11.
Q7–Q9: bounded role sessions, command-produced changes, read-only independent review.
Q10–Q12: general agent internet access, trusted images, stop/reconcile/explicit new attempt.
Q13–Q15: minimal direct credentials, both families, dependency downloads.
Q16–Q18: stop before extraction, retain capacity on uncertainty, immutable image bindings.
Q19–Q21: native tools, bounded project budgets, staged acceptance with approved live checks.
Q22–Q23: no host-agent exceptions; remove startup hooks.

The design interview frontier is empty. The operator approved this consolidated plan, including the new schema, initial limits and implementation milestones. Changes to consequential scope or security decisions must be brought back for approval rather than silently altering this baseline.
