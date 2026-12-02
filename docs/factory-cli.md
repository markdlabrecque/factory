<!-- Operator contracts for batch ownership, shared runtime selection, scheduling, recovery and read-only diagnostics. -->
<!-- Recovery maintenance settles locally before project pause gates; status reprojects saved-work followups without writes.
Live read-only scheduler authorization and delivery claims continue existing exact-head PRs. -->
<!-- Scheduled passes use each project's configured dispatch cap, counted across the shared board. -->
<!-- Operator guidance covers CLI commands, runtime ownership, scheduling, recovery and diagnostics. -->
# Factory CLI

The [Docker Foundation D1 contract](docker-execution.md) adds typed execution/image/budget
and candidate definitions plus an opt-in real-Linux proof. It does **not** activate a new
CLI executor, migrate saved work, replace the installed project loader or grant review/
publication authority. Its operator-only prebuilt-image recipe is not a runtime build/pull
path. Current commands below retain their existing implementation until the later
clean-break integration/removal milestones; do not feed them the execution-only v3 document.

The [project supervisor authority contract](supervisor.md) documents the gate inventory,
import-safe records, explicit fresh-review/managed-comment outbox boundaries and
remaining paid-runtime/application prerequisites. The exact local resolution command
below does not enable action mode, launch a review or approve a gate.
The source-only [advisory repair broker](supervisor.md#thin-host-action-broker) can inject a candidate into the existing
successful-pass/two-pass recovery scan; no production caller activates it. Disabled/observe/stopped supervisors leave
existing automatic recovery unchanged. Advice never bypasses fresh preparation, current scheduler/project authorization,
saved-run ownership, project exclusion or the existing atomic attempt charge. Waiting CI stays on existing delivery
follow-through, without new repair/model budget. Failed CI can yield a human-approved follow-up draft or an otherwise
eligible exact stopped-run repair, never authority from merely having an open PR. Missing trusted escalation/activation
capability remains held; no local record counts as delivered notification or human approval.

Dispatch and recovery enforce [image and sandbox readiness](image-readiness.md) before agent work. Recovery awaits readiness before atomic claim-and-charge, reports environment holds without spending attempts, and rechecks scheduling eligibility after the probe. New supported projects use `.factory` throughout. Strict metadata inspection refuses any `.sandcastle` entry, mixed layouts, directory/config aliases and unknown inspection results before new project writes, tracker work, reports or launch/admission effects. Init may complete a safe existing `.factory` data/image-assets directory without config, preserving existing regular files and registering only after all writes succeed. Executable legacy remnants without TOML are still refused. Existing operations require validated TOML. The shared runtime contract is a breaking change. Project owners are responsible for reviewing their own configuration and custom code; Factory does not automatically migrate them.

The [structured ticket-context contract](ticket-readiness.md#structured-ticket-context) defines complete child and immediate-parent input, bounded collection holds, provenance, hashing and untrusted rendering. Standard launch/analysis gates refuse incomplete structured input before work starts and publish typed ticket-only holds alongside project checks. Standard workflows freeze one complete snapshot per invocation for prompts and evidence, then compare fresh included-source hashes at the existing analysis/proof/delivery boundaries.

The [ticket-readiness contract](ticket-readiness.md) also defines the shared filesystem probe/report API and its passive-reader boundary. The CLI consumes these reports passively and offers explicit doctor probes. The standard normal and recovery workflows probe the prepared workspace, Git metadata and evidence mount as the actual agent UID/GID after setup/browser preflight and before invoking an implementer or repair agent. Required failures or unknown results invoke zero agents and preserve both readiness and cleanup causes. A post-container recovery failure still spends the existing admitted attempt. Exact-container teardown must be confirmed; normal uncertainty retains the runtime cleanup lease/managed entry and private run-indexed payload custody, and recovery uncertainty retains its cleanup-pending claim until settlement. Standard normal main durably records pending custody before actual sandbox construction, registers its exact returned container, and seals closure only after platform-observed absence and the entire normal delivery/launch scope has unwound. Branch/worktree receipts and readiness cleanup booleans are not payload closure authority. Complete custom workflows remain internally opaque unless their implementation calls the shared sandbox helper. No new CLI command or override handshake is introduced by this gate. Saved readiness is never launch authority.

Normal implementer stops with zero commits retain [an attributed no-commit explanation](ticket-readiness.md#no-commit-explanations) in the execution note and bounded evidence. A standard noninteractive implementer that explicitly reports `incomplete` may get one host-authorized continuation within the same session, execution, claim and remaining time. Missing or unreadable evidence, a blocker, a dirty or unknown worktree, lost ownership or exhausted time cannot authorize continuation. There is no automatic redispatch and no outcome can substitute for a real commit and independent verification. After refusal or exhaustion, inspect the saved work before deciding whether to relaunch. Existing dependency handling and opt-in recovery policy are unchanged. Owned cleanup still precedes exit; an unconfirmed teardown retains ownership.
The [host launch gate](ticket-readiness.md#host-launch-ordering) applies fresh filesystem/input checks to manual run, dispatch, scheduled starts and recovery preparation/admission. A shared project failure stops before ticket analysis, new queue/run/charged-admission records or containers. A short-lived durable managed entry already owns preflight and is released on known exit; uncertain handoff/cleanup retains it. It leaves tracker selection and existing parked/stopped history intact, with one shared report rather than per-ticket failures, tracker comments or needs-human labels. A ticket input or branch/worktree conflict holds only that ticket. Neither an ordinary dirty checkout nor an unrelated valid worktree is a blanket failure. Factory preserves conflicts for inspection; it does not repair, delete or adopt them.

The same host-owned project gate precedes explicit complete overrides, including Board reassessment and never-opted scheduled refresh, without importing their code into diagnostics or claiming coverage of opaque internal behavior. Board polling remains passive. A fresh pass may resume normal selection after success, but never implicitly retries a stopped run. Ticket-specific checks repeat before protected creation/admission, and final filesystem/Git operations remain authoritative. Saved readiness never authorizes launch.

Recovery host checks run within the existing preparation/pre-charge flow and repeat after image readiness. Complete input must still match the existing preparation before charge, including parent planning comments. A failed source or changed hash publishes a ticket-input hold without replacing the preparation. Host-known failure charges no attempt. Capacity, activity-generation, ownership and admission-time local checks still apply; no budget is refunded or reset. After a container starts, existing charged-attempt and exact-container cleanup rules remain. Settlement and scheduled local maintenance run independently of the new-launch gate, including during project holds or pauses under the existing global-off/unknown/cancellation policy. Unconfirmed cleanup continues to hold ownership, and report state-write failures are reported directly.

Standard dispatch, direct run, explicit assessment refresh, `refreshProject`, common
analysis and recovery preparation require a [current host acceptance
preparation reference](acceptance-contract.md#current-host-preparation-reference).
Missing legacy preparation, malformed state, changed requirements or unavailable/tampered
original approval/bundle returns ticket-scoped `acceptance-static` before fresh analysis
or cached-analysis reuse, without charging an attempt or manufacturing a stopped run.
The safe readiness operation `validate-prepared-acceptance` names the preparer/reviewer's
next action. Passive status, ticket and Board reads only display the saved observation;
they never prepare approval, run acceptance probes or invoke an analyst. Existing saved
work, original baseline, budgets and ownership fences remain intact.

Static checks also cover cached execution/assessment selection and direct/adopted main
before claim adoption. Analyses use the original full child/parent rendering from custody,
not a newly timestamped rendering rebound to old approval. Common analysis rechecks
custody immediately before and after model I/O; recovery's existing rechecks remain.

This is **partial source integration**, not the complete acceptance guarantee. Dispatch
now requires a separately host-prepared, authentic CURRENT matching owned baseline before
its implementation claim/child launch. The [explicit host preparation protocol](acceptance-contract.md#explicit-host-baseline-preparation-and-dispatch-admission)
uses exact private execution grants and the existing separate reservation/lifecycle APIs;
it never auto-grants execution or uses an implementation claim for preparation. Direct main
rechecks before claim; dispatched children independently recheck their dispatch-saved original
binding before adoption. Standard recovery authenticates before claim/repair charge and the
child rechecks before adoption, retaining ORIGINAL saved baseline/bundle/fullscope/runtime,
not replacing them with current integration HEAD or saved repair start. Missing original
admission identities on legacy runs are explicit preparation/migration holds, not blanket
needs-human or a budget reset. CLI status/Board show safe stored baseline reasons, next actor/
action and observed SHA/binding digest (unknown is explicit); passive reads never prepare,
reserve, start, claim or execute even when an observation is ready. Recovery preparation
`ready` is not baseline receipt authority. There is no new CLI publication command, automatic migration
or compliance claim for arbitrary complete overrides in this slice.

## Explicit batch submission and resume

```text
factory batch submit <project> <ticket-id>...
factory batch submit <project> <ticket-id> --rerun-from <old-batch-id> --execution <old-execution-id>
factory batch resume <project> <batch-id>
factory batch check <project> [<ticket>] [--json]
```

`factory batch check` is a read-only preflight. It prints one `PASS`, `FAIL` or `WARN` line per prerequisite, with a fix hint, and exits 1 if any check fails. `--json` prints `{version, ok, checks[]}` instead. It checks that Factory is installed (manifest and runtime descriptor), that `SANDCASTLE_STATE_DIR` is unset or names the registered run-state directory (batch refuses any other), that the project is registered with a readable standard-workflow configuration, that `ci.batch_test_argv` and `ci.batch_test_paths` are set, and that the configured image exists locally with the host UID/GID as its user (`docker image inspect` only, never a pull or build). The browser capability probe is not started: a cached success from an earlier batch passes, and no cache gives a `WARN`. It also checks that the family's credential is present in the environment: `CLAUDE_CODE_OAUTH_TOKEN` with the `sk-ant-oat` prefix for `anthropic`, `OPENAI_API_KEY` for `openai`. Validity is not checked, and values are never printed. With a ticket, it reads the ticket through the tracker CLI (read-only) and reports the model tier it resolves to, including the Mid default. When the configuration is unreadable, the project `FAIL` names the dependent checks that were not run. It writes no state and makes no provider calls or tracker writes.

For example, `factory batch submit web 41 38` selects exactly those two tickets. Use a registered checkout name or root path and distinct positive decimal ticket numbers, not tracker URLs or repository-qualified IDs. The host checks each named open ticket against the configured tracker repository using the runtime tracker client (`gh` for GitHub, `glab` for GitLab). An unavailable client, unreadable response or unresolved hierarchy is a lookup hold, not a finding that the ticket is invalid. No ready label is required. In subtask mode a container with Tasks (GitLab) or sub-issues (GitHub) is not runnable; name the intended units individually. Unknown hierarchy is not evidence that a parent is runnable. Selection does not search labels or expand dependencies. After reserving the branch the command runs the admitted members in the foreground. Complete workflow overrides are not converted.

Submission pins the remote tip of the registry's saved schedule branch (even when paused), or origin's symbolic default branch if none was saved. It never uses checkout HEAD or asks the scheduler to turn on. Origin must expose one matching fetch/push repository with a directly identifiable tracker host and project path. In `https://git.example.org:8443/group/repo.git`, the port is part of the tracker host; in `git@git.example.org:group/repo.git`, the colon introduces the path. Reads, fetches, leased pushes and confirmation all use the same verified **named origin**, not a second resolution of its URL. Because named pushes also update local tracking refs, submission and push require exactly one `remote.origin.fetch` mapping: `refs/heads/*:refs/remotes/origin/*` (optional leading `+`). A symbolic batch tracking ref holds. Git may update `refs/remotes/origin/factory/batch/<uuid>`, not a local branch or tag. Do not concurrently reconfigure origin or redirect its tracking ref during the operation; the batch lock does not lock checkout configuration. Ambiguous SSH aliases, different push URLs and missing base refs hold. The host checks the state path and every existing ancestor before submission effects; an alias or state inside the checkout is refused rather than creating directories through it. A new UUID and generated `refs/heads/factory/batch/<uuid>` are reserved in private host state at `<factory-state>/batches/<uuid>/batch.json`. The CLI prints the reserved ID to stderr before creating the ref; stdout reports the batch identity and member outcomes as JSON; progress goes to stderr. A new submit means **a new batch**. After interruption use **resume with the original ID**, not another submit.

Submit records the tracker-issued **repository ID** from an authenticated repository lookup (GitHub `Repository.id`; GitLab `Project.id`, also checked against configured `project_id`). Active ownership lookup and nonterminal resume contact the tracker to check that ID and require the saved checkout, repository and branch head to match. They do not reselect tickets. An unavailable tracker, missing ID or replacement repository at the same path holds, even if the replacement serves identical Git refs and commits. A version-1 record has no authenticated binding: it is preserved and refused, never upgraded by looking up the current name. Ownership reconciliation does not fetch a new base or advance a ready branch. Only the subsequent admitted delivery can advance it. Creation intent without a started push can complete from the original SHA. The reservation stores an ID, not an archive or a local retention ref. If checkout GC has pruned the commit, resume requests that exact SHA from the verified origin before marking a push. If the server no longer has or permits fetching it, resume holds without substituting the new tip or spending the attempt. If the host catches a failure before calling Git, or the OS confirms the Git executable did not launch, it retires only its own attempt under the batch lock. Resume can then create from the original reservation; a failed advance leaves the old ready head and requires fresh advance authorization. If the host dies after recording an advance intent but before creating its marker, explicit resume rechecks ownership and the old head under lock, then restores ready without pushing. Passive reads never discard the intent. An interrupted attempt with a marker but no positive receipt stays held even if the destination is absent. Both create and advance clear inherited Git push options. A matching head alone does **not** prove ownership: after an interrupted push, recovery requires Git's positive per-attempt new-ref/fast-forward receipt and exact remote readback. Even an existing branch pointing at the original SHA is a collision, not a successful creation. Missing ownership, deletion, unconfirmed attempted writes and unexplained drift hold. Preserve the private record, push receipt and remote refs for inspection; do not edit `expectedHead`, force-update a branch, or reset the batch to retry.

`factory batch submit web 41 38` runs passes while a new claim makes progress. If an external prerequisite holds, inspect `outcomes[].reason`, resolve it, then run `factory batch resume web <batch-id>`. For just one pass, use `factory dispatch --project <name> --batch <id>` or `factory tick --project <name> --batch <id>`. An exhausted rejection stops that member; its dependants stay held, while unrelated members can land. Once every member is delivered, stopped, or held behind stopped work, `status: handed-off` records the destination and exact `observedHead` for operator testing. Read each member’s gate, Git and tracker facts separately: a landed commit with incomplete tracker completion is not clean delivery. The handoff is historical. Later resume or explicit passes read that same snapshot, even after human changes; they do not retest, repair, revert or merge onward. These foreground commands neither schedule service work nor discover tickets by label. See [batch selection, holds and delivery observations](ticket-readiness.md#explicit-batch-selection-and-admission).

**Host API for dispatch and delivery:** the installed app's `cli/src/batch.mts` exports `readOwnedBatch(paths, project, id)` for a passive, checked `BatchIdentity`. Supply host-owned `paths.state` and `paths.projects`, not paths from ticket/worker input. The result contains `version`, `id`, canonical `root`, `repository`, stable `repositoryId`, fixed `members`, `baseRef`, original `sourceSha`, generated `destinationRef` and `expectedHead`. Re-read for each decision; a saved copy is not current authority. After independently authorizing a particular candidate, a trusted host delivery caller can invoke `advanceBatch(paths, project, id, expectedOld, nextCommit)`. It derives the target from the record, checks ancestry and the exact old head, rechecks authenticated repository identity before recording an advance attempt, and settles only an observed host fast-forward. Tracker identity reads and the Git ref transaction are separate service operations, not an atomic lock across both services. It takes **no destination ref** and has **no CLI command**. Use `resumeBatch(paths, project, id)` for explicit reconciliation; it does not retry an uncertain advance. Use the installed host module at the coordinator boundary, not inside project code or an agent. Standard delivery uses the admitted-member coordinator described below; do not expose the raw Git primitive to a worker or use it to retry a gate.

A batch identity authorizes neither a passing gate nor a delivery. Foreground dispatch must acquire each member’s own admission claim before running the gate and the exact delivery coordinator. The standard gate uses bounded on-demand checkout tools, not a prompt containing the repository. The implementer stages explicit edits and can run scratch checks in writable, network-disabled Docker copies; only a separate checkout of the prospective commit can provide gate test evidence. Both read-only reviewers must approve the same candidate. The host requires a trusted local image with no declared volumes or embedded credentials. If checkout ownership or cleanup cannot be proved, inspect the named `factory-batch-…` container and the saved member outcome; do not assume an interrupted run passed or delete a container whose ownership cannot be verified. Evidence under an earlier checkout policy cannot authorize a new delivery. See [batch role execution](execution-context.md#prospective-batch-attempt-host-api). Factory does not merge the batch to its onward base.

### Preserving a stopped execution

An explicit `factory batch submit web 41 --rerun-from <old-batch-id> --execution <old-execution-id>` requests **one fresh execution of the same ticket**, not continuation of the stopped one. Both UUID selectors are required together, with exactly one ticket. Plain submit is unchanged; it cannot replace a batch-owned run. There is no rerun verb, implicit resume retry, Board retry control, automatic cleanup or budget reset.

Eligibility is deliberately narrow: the exact current identity-bearing stopped standard execution must have a validated terminal handoff with no candidate, gate attempt, ready delta, delivery journal or observed publication/effects. Active/unknown ownership, recovery/custody/branch fields, foreign or legacy identity-less records, corrupt/unknown fields and unsafe paths hold. The existing gate DB must be privately owned and readable with no pending SQLite journal/WAL; these formats have no never-created certificate, so absence is unknown, not an empty gate. The host verifies the predecessor's still-owned remote ref. Because old checkout names lack execution custody, a read-only engine inventory must show **no** `factory.batch.checkout` containers anywhere; an unavailable engine or unrelated retained checkout also holds conservatively. Resolve custody through existing exact-owned inspection/cleanup, never by assuming a dead PID means absence.

The successor pins the **current configured remote source** through normal submission, never the failed batch's ref or SHA. The predecessor raw run bytes are frozen under `batches/<old-batch>/member-<ticket>/run.json`; `provenance.json` binds SHA-256, root, structured tracker/stable repository identity, execution, original refs and the attributed old log hash (or explicit missing log). Existing evidence, gate/command databases, push receipts, refs, telemetry and legacy logs are neither erased nor rewritten. `<state>/<project-key>--<ticket>.json` remains the current-ticket projection and may point to the successor. A conflicting existing snapshot is an inspection hold, never an overwrite. Raw files are bounded to 1 MiB, attributed log reads to 16 MiB, and passive gate-scope inspection to 10,000 rows/4 KiB per scope; unsafe, changing or oversized evidence holds.

The original private admission ledger and a positive, definitive project normal-generation counter must still exist; absence, a missing/zero counter, unsafe links or corruption hold both submit and named resume. They are never interpreted as an empty new store or permission to recreate/reset budgets. Before any successor push, shared admission holds a durable non-reapable `rerun` reservation: ticket, project/root namespace and one capacity slot remain fenced after owner death. The successor's version-3 `batch.json` contains immutable predecessor/execution/raw-digest intent. `initial-run.json` retains fresh initialization; `normal-admitted.json` records conversion and its actual claim timestamp, never replay authority. Stable admission/initial-stage event IDs are emitted only from confirmed normal conversion/receipt, not provisional projection publication. Managed entries created for the transition carry `rerunBatch`; named resume may retire only an exact tagged, positively dead **pre-normal** entry while its durable rerun claim still proves no worker was launched, retaining `entry-preexecution-<entry-id>.retired.json`. Ordinary, live/unknown, foreign and post-normal orphan entries are never reaped by this route. Projection publication precedes normal-claim conversion under the existing admission mutex. Pre-conversion replay accepts only that exact initialization (adopting the actual new host PID); normal conversion advances the normal generation once, without spending/resetting recovery or gate budgets. The new execution has its own UUID, timestamps/history and log: no predecessor stop diagnostics, manual verdict, model, branch, proof or delivery state is inherited.

Keep the ID printed on stderr. After interruption use **`factory batch resume web <successor-id>`**, not another submit or dispatch/tick. Only named resume can reconcile an intent/reservation, finish preservation, use the existing leased ref/receipt transaction and finish pre-execution conversion. A marker without a positive push receipt stays held, even if the remote ref is absent. A normal-admitted interrupted execution is never relaunched; inspect its held/stopped evidence. Once superseded, the old selectors refuse with the successor identity. Old terminal resume, dispatch and tick remain historical reads and cannot acquire successor authority. All normal current runtime/config/input/readiness, auth, independent gate/review and exact-delivery checks still apply.

### Reading a member's delivery result

The admitted host records the member’s latest approved binding and observed effects in `<factory-state>/batches/<uuid>/member-<ticket>/delivery.json`. An absent record is not delivery. Selection, `gate: approved`, `git: landed`, and `tracker: complete` are separate facts:

| Result | Meaning and next action |
| --- | --- |
| Approved, Git `not-started` | No publication was attempted. Check `reason`. A known host advance needs a rebuilt commit, passing tests and both reviews again. Unknown movement holds. |
| Gate `stopped`, Git `not-started` | A rebuilt gate exhausted its reviews. The durable gate journal takes precedence over an earlier pre-publication approval, including after restart. Do not republish the approved predecessor. |
| Git `attempted` / `unknown` | Inspect the named attempt, positive Git receipt and actual owned branch. A matching SHA alone is insufficient. A private attempt settlement records a previously confirmed push and exact owned readback; tracker unavailability cannot erase that historical landing. Resume the same admitted run to observe, not to push again. |
| Git `refused` | Git rejected the exact update. Inspect protection, permissions and movement; do not force or fall back to a PR/MR merge. |
| Git `landed`, tracker not `complete` | The commit landed. Do **not** reimplement or repush it. Inspect the selected ticket: a child must be closed, a standalone issue open with its configured done label and without the ready labels. Before a tracker intent, a failed read leaves `not-started`: resume the same live authorized run to recheck and complete. After intent an uncertain tracker write is read back, never blindly repeated. |
| Git `landed`, tracker `complete` | Confirmed member delivery. This historical result does not certify the *current* branch head or grant onward promotion authority. |

### Batch provider stop diagnostics

A standard batch member can stop **before a proposal or gate attempt exists**. Inspect the host run record and `batches/<batch-id>/selection-<ticket>.json`, which retain `stopDiagnostics`; the selection also records the classified `reasonCode`, while the run retains the stop note. The member log (`factory logs <ticket>`) also has a separate `stop-diagnostics` JSON line. The stopped-stage telemetry event carries the same safe fields. Later passes of the owning batch preserve this terminal evidence, not restart the member. A different batch held by the existing run does not inherit its counters in its selection record.

The [shared reason-code enum](../board/execution-events.mts) distinguishes input/answer, tool-call/context and local-check limits, invalid history, checkout/tool failures, deadline, transport and cancellation stops. Existing auth/provider/malformed/no-edits classifications and fallback `unspecified` remain. These are observed failure categories, not a diagnosis of provider internals. For example, `tool-failed` includes rejected arguments; `checkout-failed` includes unverifiable checkout completion/cleanup, not just a command exit.

The [telemetry diagnostic schema](telemetry.md#version-1-event-contract) defines the allowed fields and bounds. Their operator meanings are: `providerTurns` (attempted process turns including the existing retry), `toolRequests` (tool envelopes observed after history validation, including requests rejected before dispatch), `toolServices` (tools that returned, including error-valued results), `initialBytes` (current send input), `answerBytes` (accumulated captured stdout), `contextBytes` (accumulated serialized tool-result prompts), `elapsedMs` (time since session start) and `remainingMs` (time until the role/active-send deadline), measured with the monotonic clock. `phase` identifies the active host boundary, not necessarily the stop cause. Diagnostic saturation does not change the actual guards. An initial checkout failure has phase `checkout`, elapsed checkout time, zero session counters and zero remaining time because no session started.

32 serviced tools can still be followed by final `done`; the 33rd tool request is refused before service. Malformed re-prompts share the existing call allowance. Context bounds are checked **after** service: matching request/service counts do not mean the result reached the next provider turn. A thrown tool has one more request than service. History rejection can retain a read-shaped last reply with zero accepted tool requests. No content, paths, transcript or exception text is added to the diagnostics; existing bounded, redacted reply/stderr tails remain unchanged.

Missing fields in historical records mean **unknown**, not zero. Stage history (including `historyComplete`) describes stage transitions, not model/tool history. These new observations cannot reconstruct the cause of a previously stopped run whose counters/private history were not retained, and do not authorize retry, raise budgets or establish delivery. See [telemetry schema and limitations](telemetry.md).

Use `cli/src/batch-delivery.mts:readBatchDelivery(paths, {project,batch,ticket})` for a passive historical lookup. The dispatcher’s `batchDeliveryObserver(paths, project)(ownedBatch, ticket)` also rechecks the current owned head and verifies that the landed commit is included. Missing, waiting, unknown and stopped outcomes are not delivery. Preserve the outcome, gate store and push receipts on an operator hold. Legacy verification, repair and CI-followup paths cannot publish, merge, or infer completion for the reserved batch refs. No tracker or Git action targets a parent or the onward base.

### First batch run

This repository's `.factory/factory.toml` selects the `anthropic` family (Claude subscription) and a fast, offline batch gate test (`node --test orchestrator/docker-contract.test.mts`, paths `orchestrator`). To run one real ticket:

1. From this checkout, run `factory install`. It needs network access for the private runtime's `npm ci`. It also enables and starts the `factory-board.service` user unit, serving the Board on http://127.0.0.1:4444; `factory uninstall` stops and removes it.
2. Register the checkout with `factory project add .`, then run `factory doctor --project <name>`.
3. Build the Node 26 gate image once from `.factory/Dockerfile` (the official Bookworm base is digest-pinned). Factory never builds or pulls it on the batch path: `docker build -t sandcastle-factory --build-arg AGENT_UID=$(id -u) --build-arg AGENT_GID=$(id -g) .factory`.
4. Make sure host Pi lists the subscription models: `pi --offline --no-extensions -e ~/.pi/agent/extensions/pi-claude-subscription/index.ts --list-models pi-claude-subscription`.
5. Store the Claude token in a private file (`chmod 600`) and pass it only to the submit command, for example `CLAUDE_CODE_OAUTH_TOKEN="$(cat ~/.factory-claude-token)" factory batch submit …`. Do not export it in your shell profile or put it in `factory.toml`. Use the same pattern for `factory batch resume`.
6. Write a tiny docs-only ticket whose description contains `**Model tier:** small`. A missing tier defaults to Mid (Sonnet); an invalid or conflicting tier holds before dispatch.
7. Run `factory batch check <project> <ticket>` with the same credential prefix as submit, and fix every `FAIL`. Then run `factory batch submit <project> <ticket>`. Keep the batch ID it prints to stderr.
8. If a member holds, read `outcomes[].reason` in the stdout JSON and fix that cause. Run `factory batch resume <project> <batch-id>`; never submit again. A **stopped** member is terminal for its batch: `batch resume` does not retry it. For an eligible pre-proposal stop, use the explicit [preserving submit](#preserving-a-stopped-execution) with its exact batch/execution selectors; other stopped work is outside that route.
9. Success is `status: handed-off`, with the member showing `gate: approved`, `git: landed` and `tracker: complete`. The commit is on `factory/batch/<uuid>`.
10. Review that branch and merge it yourself. Factory does not merge it onward.

## Local persistence durability

Authority and receipt writes use atomic private files with strict file/directory
synchronization. Newly created containing directories are synchronized as well;
visibility after a rename is not a successful durable acknowledgment. Unsupported
or failed directory syncing is an I/O hold/error, not a best-effort success.
A failure after rename may leave a visible record: inspect retained journal and
ownership/evidence before deciding the next step. Do not erase it, reset charges,
retry a generation from absence or assume it was unsent. Private provider-receipt
reopen also requires successful synchronization before returning known resources;
uncertainty is null/unknown, never a zero bill or cleanup permission. No command
repairs unsupported storage or changes filesystem configuration automatically.

## Shared admission compatibility and supervisor exclusion

Admission state is version 3. Validated v1/v2 claims, generations, recovery pending
charges, consumed candidates and v2 exclusions migrate without reinterpretation on the
next commit; read-only access does not migrate on disk. V3 adds durable `rerun` claims,
which never expire with their owner and cannot be transferred/released through generic
claim APIs. Transition-specific managed-entry tags are v3-only; they grant no execution
or generic orphan-cleanup authority. Prior strict readers reject v3; never downgrade or remove the fence fields.
Missing mandatory exclusions, corrupt stores and unknown versions hold without overwrite.

**Coordinated upgrade only:** stop every older/unmanaged writer before selecting the
complete updated CLI and shared admission/Board/runtime bytes. Mixed-version writes are
not supported. Ordinary authenticated batch records remain v2; preserving successor
records are v3 and older batch code refuses them. The host-only history/transition
helpers ship with the copied CLI app; changed existing shared modules change the flat
runtime identity without adding a parallel scheduler or storage engine. Implementation
tests are not evidence that an installed runtime or live store has been upgraded.

The owned baseline source API also requires the v1
`admission/baselines.json` sidecar. Under the same shared lock, retained baseline
reservations count against normal/recovery/delivery capacity; conflicting managed
entries refuse them and supervisor acquisition requires their quiescence. Pending
rerun claims also refuse baseline admission at the same root or a colliding sanitized
project namespace, even across tracker hosts or changed tracker configuration. Baselines
are not implementation claims, run records or recovery attempts/charges. They survive
controller/worker death, cancellation and ambiguous cleanup until exact-owned engine
settlement. There is no age reaping or public force-release/retry command. Immutable
publication indexes remain under `admission/` after confirmed release.
**Older v2 code ignores this sidecar**: quiesce old/unmanaged work and select the
complete updated admission/board/supervisor runtime before calling this source API.
No new CLI, automatic baseline, implementation admission or candidate proof is enabled
by this increment. See [owned baseline producer](acceptance-contract.md#owned-baseline-producer)
for trusted execution grants, synthetic project-local reset and retained evidence.

Managed run/dispatch, standard direct entrypoints, recovery launch and delivery
admission honor durable supervisor exclusion before effecting work. Tokenless manual
starts acquire normal ownership, rather than bypassing admission. Durable preflight
entries are not implementation runs and do not advance generations/repair charges.
Orphan entries and supervisor holds are retained, including dead owners. A canonical
root match **or** colliding tracker/run-state namespace conflicts; exact ownership
checks bind root **and** structured tracker, invocation/fence and PID/start.

These are source primitives used by the explicit diagnosis command below, not execution authority. `settleAdvisory` can
close an actual registered/authorized invocation only with revalidated immutable known
provider usage and confirmed whole-group cleanup. Journal CAS atomically finishes the
reservation and retains full reserved charge plus a local human-required disposition,
without usable advice or a pending notification. Exact release reads that validated
closure before taking the separate admission lock, then rechecks the current hold's
project/invocation/fence/controller owner before deletion. No nested locks are used.
No-send closure is unsupported: absent authorization, exited controller, reference
strings or callbacks do not prove no-send/cleanup. Unknown evidence stays held.
See [the exclusion protocol](supervisor.md#shared-admission-exclusion) for strict
journal compatibility, source-only boundaries and the journal's sole send authority.
The [managed entrypoint audit trace](supervisor.md#managed-entrypoint-audit-trace)
maps each CLI/direct/recovery/delivery start to its guard, genuine ownership and
first protected effect. A dispatched handoff retains its exact token; a refused
handoff cannot silently become a fresh manual start. Recovery refusal occurs before
pending-charge replay or consuming an advisory candidate, not after charging it.

Before any future activation, quiesce older runtimes and unmanaged work and select a
complete compatible runtime everywhere. The guarantee does not cover mixed old or
arbitrary nonparticipating code. The initial claim also requires conservative
shared-store quiescence; all legacy raw records without definitive ownership/payload
cleanup hold regardless of queued/waiting/done/stopped labels or controller death. The
source admission API may exempt only one explicitly named current modern saved run
with a complete source/runtime/claim-bound immutable normal custody seal; new
attempts and recovery/delivery ownership cannot inherit it. It never deletes or
filters other raw records, and active entries/claims still hold. This prerequisite
adds no public quiescence-attestation command or automatic cleanup/recovery. No real installation,
rollout, paid probe or pilot acceptance is implied by offline copied-runtime tests.

For the exact source acceptance matrix, immutable baseline evidence and future
paid-approval prerequisites, see the [operator-held acceptance runbook](supervisor-acceptance.md).
Status/explain are passive observations, **not readiness/provider probes**; diagnose
is **not a dry run** and can spend once eligible. Never enable services, opt in or
unpause a project merely to diagnose. A separate advisory authorization switch is deferred.

## Explicit advisory diagnosis

```sh
factory supervisor diagnose <ticket> --project <name|path> [--auth api-key|pi-login] [--json]
```

This explicit request selects exactly one registered canonical project and its current
saved execution. Positive decimal ticket numbers only; no historical run, model,
actor, capability, budget-reset or authentication flags. The actual command calls
`prepareSupervisorHost` and its `invoke`/existing `diagnoseProject`; it does not
create a second host or enable act. Observe permits explicit advisory diagnosis
within existing controls; global off/unknown, never-opted-in/paused projects,
stopped mode, unsupported/opaque complete overrides, missing originals/policy,
and unresolved human/denial holds still refuse. Ordinary complete overrides are
unchanged for non-advisory work.

The supported API-key route accepts only an already supplied bounded non-secret-in-output
`OPENAI_API_KEY` environment handoff. It never discovers credentials, reads auth
files, resolves vault references or probes a token/model. Missing/invalid auth or
unsupported family is held before new paid acquisition; exact retained reuse needs
no new paid call or key. The private host/project cumulative ceilings, owned worker,
one-use send gate, receipt settlement and exact cleanup/reconciliation are unchanged.

### Explicit subscription diagnosis

`--auth pi-login` selects Pi's existing OpenAI **Sign in with ChatGPT** login;
`--auth api-key` (the default) retains the hard-bound API-key contract above.
There is **no fallback** between them. The private host policy must select the
matching [profile](project-config.md#advisory-host-policy-source-foundation), or
the command holds before auth/reservation. Project TOML and ticket text cannot
select a credential, endpoint or profile. The model remains fixed OpenAI Mid/high.

For a new subscription call only, the host invokes supported
`pi auth print-bearer-token --min-expiry 50m --provider openai` from a disposable
non-project working directory. Pi may refresh its own login. The parent imposes a
20-second deadline, bounded stdout/stderr, cancellation and owned-group termination.
A classified Pi-login hold adds `piLoginFailure: { stage, cleanupUnconfirmed }`
to the existing version-1 JSON, in both output formats. `stage` is a stable code:

| `stage` | Observed condition |
| --- | --- |
| `setup` | The temporary working directory or bounded child setup failed. |
| `spawn` | The child could not be started. |
| `timeout` | The parent deadline expired. |
| `cancelled` | The handoff was cancelled. |
| `exit` | The child exited nonzero or by signal. |
| `output-limit` | Child stdout or stderr exceeded its byte limit. |
| `malformed-bearer` | No valid bearer was returned. |
| `cleanup` | The child closed successfully, but group absence was not confirmed. |
| `unknown` | The handoff failed and its stage could not be classified, including unrecognized resolver exceptions. |

`cleanupUnconfirmed` is `true` when group absence could not be confirmed; it can
accompany another failure stage. A group kill request is not proof of cleanup.
The existing `reason` field carries fixed operator prose. Other held results and
successful results omit `piLoginFailure`; the unclassified legacy Pi-login reason
is not assigned a stage retroactively. The codes describe local observations,
not why Pi refused, whether a login expired, or whether any remote work stopped.
Raw exception text and child output are never printed. If the journal is unreadable
or the project record is missing after a classified auth hold, a minimal held result
preserves the reason and `piLoginFailure` and omits journal-derived accounting.
Omitted accounting means unknown, not zero cumulative charges. Held results still
exit 1 (absent the usual signal exit override) and do not authorize retries.

No auth values are written to Factory files, logs, basis hashes or agent mounts.
Auth resolution precedes exclusion/runtime pins/reservation and runs outside their
locks; on success the host rebuilds current authorization. A failed handoff
neither falls back nor acquires paid ownership or reserves a call. Exact retained
advice reuse needs no auth. The API-key environment is ignored for this selection.
Do not place bearer tokens in `OPENAI_API_KEY`.

Under the owner's revised contract, subscription output has a **4,096-token
best-effort target, not a remote ceiling**. The pinned serializer omits remote
output/cache controls and emits top-level high reasoning. True usage may arrive
only at terminal completion, so the target is checked locally at settlement;
it cannot stop hidden reasoning at token 4,096 or cap generation after local
process death. Existing wall-clock/process/output-byte guards still apply.
Over-target advice is withheld with a durable human stop; known usage is logged
as known, even above the target. Cumulative token charge is the larger of the
admission reservation and known actual usage, with no refund/reset. Missing usage
or unconfirmed cleanup retains the charge/exclusion/pins and forbids replay.

Subscription calls reserve the existing 1,054,096-token admission target and **zero
API monetary debit**, not a larger API-price-derived reservation. Projections label
`costKind: subscription-api-invoice-not-applicable` and `apiInvoice: not-applicable`;
zero debit is not measured zero resource use or an invoice. Positive finite legacy
USD configuration and prior API charges remain intact, but no API-rate charge is
invented for this route. See the [revised provider contract](design/supervisor-provider-contract.md#owner-approved-subscription-profile).
Source/offline support does not install/activate anything or authorize a live call.

**Default held rollout prerequisite:** new paid acquisition reads the private operator
record `Paths.config/supervisor-rollout.json`. Absence or any unsafe/invalid binding holds
before exclusion/pins. This is expiring **human attestation**, not automated proof that
older runtimes or unmanaged work stopped. Actual runtime compatibility and raw saved-run
custody/claims checks still apply, including legacy/unknown records. Component-only host
callers retain their explicit prerequisite API; the public CLI cannot inject it. See the
[manual maintenance-window contract](#operator-rollout-attestation). No installed journey,
live pilot permission, policy provisioning, scheduling, review, recovery, gate edit,
delivery or notification is implied.
Do not enable/mutate a project merely to get past a hold.

Output is version-1 JSON (`--json` compact, otherwise pretty) with advice-only authority,
`held|proposed|reused|human-required`, safe project/ticket/current-run identity,
invocation/diagnostic/incident IDs where present, bounded reason/recommendation kind,
reservation, known/unknown actual accounting, cumulative charges and safe local evidence
references. Diagnosis results that reach the journal projection also include `transport`:
`{state: "observed", observation: {outcome: "http-response", status, requestId}}`,
`{state: "observed", observation: {outcome: "fetch-rejected", status: null, requestId: null}}`,
or `{state: "unknown", reason: "missing-or-invalid-transport-observation"}`.
The HTTP status is an integer from 100 through 599; an absent or invalid allowed
`x-request-id` is null. Early validation or classified authentication holds may omit
this field. Reopening validates private evidence against this invocation's grant and
send authorization; legacy, missing, unsafe or invalid evidence is unknown. A fetch
rejection does not prove no transmission, and an HTTP status alone does not diagnose
authentication or prove provider acceptance, usage, cleanup or safe retry. Local
publication failure holds the request; a record visible after a failed sync is not
by itself a durable acknowledgment. See [transport evidence](supervisor.md#bounded-transport-observations).
No raw prompt, stdout/stderr, provider stream, reasoning or secret is printed.
Advice grants no execution authority. Exits: 0 proposed/reused, 2 retained human-required,
1 held/invalid/failed. Status/explain still exit 0 for successful observations of holds.
SIGINT/SIGTERM request owned cancellation and await its bounded settlement, then exit
130/143 respectively; they do not claim immediate termination. Pending/unknown accounting
retains full charge and exclusion. Separate `stop` writes only its durable fence and
reports pending cancellation, never kills a raw PID.

## Supervisor inspection and project controls

```sh
factory supervisor status --project <name-or-path> --json
factory supervisor explain --project <name-or-path> --json
factory supervisor mode observe --project <name-or-path>
factory supervisor mode act --project <name-or-path> --pilot --confirm
factory supervisor stop --project <name-or-path>
```

Project selection uses the existing registered name/path/current-checkout resolver.
Status and explain emit the same stable version-1 JSON projection (`--json` selects
compact output; otherwise pretty JSON). Retained supervisor collections are bounded
to 128 entries per page, with deterministic key order and unresolved holds/unsettled
owners first. `--offset <nonnegative-integer>` pages each collection; `pagination`
reports total/before/after counts. Compare `revision` between pages; concurrent
changes require restarting inspection. Global human-required and pending-owner totals
are computed over all records, not just the page. The journal is never truncated. They read local records only: mode/operator,
worker owners, incident/evidence hashes, proposals, host refusal, human requests and
notification receipts, reviews, configured and cumulative budgets, retained execution
observations, confirmed merge progress and next observation. Review approval is not
execution, verifier PASS or completion; notification delivery is not approval.
Original prompts, hidden reasoning, raw model stdout/stderr, full gate patches and follow-up draft bodies are excluded. Proposals include exact retained proposal IDs, category/path and bounded rationale/alternatives/risks, not before/after code. `diagnostics` include diagnostic/invocation/run identity, basis/snapshot references and the same bounded non-authorizing recommendation as diagnose: rationale, alternatives and typed wait/observe/request-repair/gate-change/follow-up-draft/escalate next steps. No recommendation routes to the legacy action broker, creates a ticket or grants execution authority; future execution still requires all original gates.
Display text/references are bounded/redacted; inspect originals separately under the
host-user trust boundary. No tracker refresh/write, model, review, repair, service
probe, reconciliation, charge, report publication or journal creation occurs on read.
An absent journal displays observe with explicit `journal.state: none`, not finished work or an error. Passive admission inspection independently reports paged exclusion owners and complete totals, including orphan holds before a journal exists. Dead/unknown owners never release holds; missing/corrupt admission is unknown, not zero. Reservation accounting distinguishes reserved resources, nullable actual usage, provider-usage-derived versus legacy-component-reported provenance, and unknown usage. Units are tokens and micro-USD derived charge, never provider invoice dollars or refunds. No known usage is `null`, not zero.
Corrupt/foreign state refuses with a secret-safe actionable error; it is never repaired.

Mode/stop record an OS-user audit in the host journal only. Observe fences new review
and supervisor actions, and stop fences new diagnosis too. Neither changes global
scheduling, unpauses a project, cancels implementation runs, resets budgets, clears a
denial/human hold or edits saved work. `act` needs explicit `--pilot --confirm`, enabled
finite project/role budgets and actual supported workflow/authority/notification and
global-budget/provider enforcement prerequisites. **The shipped CLI has no complete
activation adapter and refuses act**, even with valid project limits and confirmation.
No flag waives this refusal; offline injected services test the necessary control
contract, not runtime activation. Future supported activation must supply real host
prerequisites and still obtain current per-operation admission/proof.

Stop commits its fence before attempting owned-worker cancellation. With no unsettled
workers it exits 0. The committed workers accept cancellation through their host
AbortSignal/owned-group termination boundary; there is no safe cross-process CLI
cancellation handle in the shipped runtime. When a reservation is active/ambiguous,
stop exits 1 with **cancellation pending**, retaining its charge and ownership rather
than signalling an unverified PID or claiming a broad kill. A trusted injected host
adapter can cancel only the exact diagnosis/review reservations. Pending already
admitted operations are not rolled back; running workers recheck durable mode before
spawn/output, and their bounded deadline/termination still applies. A mode change may
leave completion CAS stale, retaining accounting/cleanup uncertainty for inspection.
No automatic release/refund/retry follows. Do not interpret stop as implementation,
container, tracker POST or admitted gate-operation cancellation. Resolve remains the
exact separate command below, never a blanket approve/resume.

The [final offline acceptance audit and observe-first runbook](supervisor.md#final-offline-acceptance-audit)
distinguish copied public controls from injected source APIs. The current release
must **STOP before action opt-in**: missing host/provider/capacity/cancellation and
scoped execution-owner capabilities remain blockers, regardless of merged child
PRs or passing component tests. Release/install approval and any future one-project
pilot are separate decisions. Preserve all work, proof, denials, history and budgets
on observe/stop; cancellation pending is not confirmed termination or settlement.

## Operator rollout attestation

This source contract is for a **future separately authorized operator maintenance window**,
not permission to configure or activate a live installation. During that window the operator
must independently stop/quiesce older Factory runtimes and unmanaged work sharing the run
store, establish host-only mount/resource isolation, and inspect ownership/custody. A human
assertion cannot bypass unknown legacy records, live claims, unsupported artifact ABI,
changed selected dependencies, policies or controls. No automated quiescence proof is claimed.

Only after those checks, a future authorized operator may manually write UTF-8 JSON at
`Paths.config/supervisor-rollout.json` with this exact schema (placeholders are not valid IDs):

```json
{
  "version": 1,
  "project": {"root": "/canonical/project", "tracker": {"kind": "github", "host": "github.com", "project": "owner/repo"}},
  "host": "<host complete-runtime SHA-256>",
  "hostDependencies": "<host dependency-manifest SHA-256>",
  "selected": "<selected complete-runtime SHA-256>",
  "dependencies": "<selected dependency-manifest SHA-256>",
  "recordedAt": "2026-11-17T00:00:00.000Z",
  "expiresAt": "2026-11-17T01:00:00.000Z",
  "olderRuntimesQuiesced": true,
  "unmanagedWorkQuiesced": true
}
```

Use actual current complete-runtime identities, not arbitrary source commit IDs. The directory
must be canonical, current-UID-owned mode **0700**, outside project/runtime mounts; the record
must be a current-UID-owned mode **0600** regular file with one link, at most 16 KiB. Aliases,
links, special files, invalid UTF-8, unknown fields/versions, foreign structured tracker/project
or either runtime/dependency identity, future recording time and expired/stale windows hold.
Times are canonical UTC ISO strings; the entire attested window is at most 24 hours. No
secrets, keys, budgets, enable/mode or approval fields belong in this record. No command creates,
renews or edits it, and there are no rollout/debug/actor/capability flags.

A new call needs the **full configured diagnosis timeout** remaining at registration; otherwise
it is refused rather than silently extending expiry. Fresh reads before authorization and
publication must match the pinned record identity. Expiry, replacement or content changes
invalidate inflight new authorization/usable output; cleanup/accounting still remain required.
The immutable grant and registered policy pin its identity, transitively binding receipts.
Renewal requires repeating the operator checks; renewal alone does not change diagnosis basis,
resend unchanged advice, replenish incident allowance, reset cumulative history or raise spending
authority. The separate finite enabled host policy, all project/role caps, global ON and project
opt-in remain mandatory. Status/explain do not read this record or refresh platform/provider
state, acquire leases or write. Offline tests use disposable synthetic operator assertions only.

## Advisory host policy foundation

The advisory source foundation defines a private host policy at
`Paths.config/supervisor.json` (normally `~/.config/factory/supervisor.json`),
separate from project TOML. Its [strict schema](project-config.md#advisory-host-policy-source-foundation)
requires explicit enabled state, the exact shipped fixed OpenAI profile, capacity
one and finite cumulative token/micro-USD/call ceilings. There are **no defaults**,
reset/refund command, automatic provisioning or policy upgrade. The config
directory and policy file must be owner-only, outside all agent/project mounts;
missing, unreadable, linked, malformed, unknown or insufficient policy holds.

The explicit diagnosis command above consumes this foundation; no host-policy
provisioning/inspection command is shipped. The separate rollout record above is read-only.
Existing status/explain remain passive journal
observations, not validation of current host spending permission. The source host
loader can inspect and validate policy without writing it; a later explicitly
approved installation/configuration step must establish the private directory and
compatible complete runtime. Do not create policy or enable scheduling merely to
make a diagnosis pass. Current global-off/unknown, project pause, stop and retained
human/denial holds still win. The [one-use authorization contract](supervisor.md#advisory-grants-finite-host-policy-and-one-use-send-permission)
records send/stop ordering and legacy uncertainty. This change performs no real
policy installation, service/registry/project/scheduler mutation or paid probe.

## Supervisor scheduler lifecycle boundary

`factory tick` now collects short project checkpoint/completed-pass/failure hints and
hands them off **after releasing its lock**, without awaiting model/reviewer work.
Rotation, shared dispatch caps, recovery admission/charges, saved absolute CLI/Node/PATH
routing and macOS `factory supervise` retain their existing meaning. Refresh hints do
not grant authority. A trusted source host can also signal gate/delivery/prerequisite/
requirement or exact audited owner-response changes through the same bounded helper.
Full original snapshots and material identity, not hint IDs or model output, decide
reuse; unchanged retained waits spend no new paid call after restart.

The default transport has no host binding and launches nothing. The explicit
[`supervisorWakeups` source API](supervisor.md#outside-lock-event-and-lifecycle-transport)
connects the committed diagnosis, independent review and optional scoped application
APIs. Every scheduled stage requires current one-project durable act/pilot plus host
global-on/unpaused/registered authorization. Durable observe/stop and cancellation
fence scheduled diagnosis too. A live owning host can abort only its retained
supervisor/reviewer controller; no raw PID or implementation process group is killed.
A separate CLI still reports unsettled cross-process cancellation as pending.

This source hook does **not** establish missing runtime capabilities: provider-enforced
all-in ceilings/accounting, a joint implementation/supervisor finite resource lease,
an authenticated cross-process cancellation channel, or an execution owner explicitly
carrying the scoped amended context through new analysis/separate verification/new
proof/current delivery. Missing capabilities hold; the CLI still refuses act. Approval
or an application artifact is not verifier PASS/merge authority. No automatic pilot,
rollout, resume, tracker POST, recovery budget source or second retry scheduler is added.
See the feature reference for exact transport, cancellation and residual boundaries.

## Supervisor human-request resolution

```sh
factory supervisor resolve --project <name-or-path> --incident <exact-incident-id> --request <exact-request-id> --proposal <exact-held-proposal-hash> --reason "Owner decision after inspecting originals" --abandon --confirm
factory supervisor resolve --project <name-or-path> --incident <exact-incident-id> --request <exact-request-id> --proposal <exact-held-proposal-hash> --reason "Permit only this material successor and new review" --revised <exact-new-proposal-hash> --confirm
```

This is a **local host-user control**, not tracker approval or an action-mode switch.
Choose exactly one of `--abandon` or `--revised`; the latter cannot reuse the held
proposal. Without confirmation, exact IDs, a reason and validated project identity,
the command refuses without changing the journal. Registered project resolution is
the same as other run controls; without `--project`, use the current registered
checkout. It reads validated TOML, never executes project configuration or fetches
credentials. OS UID/username supplies the audit actor; there is no actor flag or
trust in a tracker comment/model response. Exit 0 means the resolution audit was
committed, **not** gate approval, review/repair launch, proof or merge authority.
Unknown/unsettled worker accounting or a foreign/already-resolved request exits 1.

Inspect original retained review input/process/result and human request in the
host-owned `<state>/supervisor/state.json` and its referenced sidecars before
resolving. Do not edit that journal manually. Denials, pending/delivered requests,
original gates/work and cumulative charges remain retained. Abandonment permits no
replacement. A revised exact hash requires a new material incident and fresh
independent review; A→B→C resolution chains retain all history without resetting
budgets. This command does not automatically resume a worker or clear the original
denial. The inspection/mode/stop controls above do not replace exact resolution;
the outside-lock source hook below does not resume it.

The [source-only escalation contract](supervisor.md#durable-managed-comment-outbox)
delivers one managed comment to the exact ticket or an explicitly configured
same-project operator issue for project-wide requests. There is no fallback ticket.
Only an actual tracker API comment receipt marks notification delivered; it never
means human approval. Observe or absent host notification authorization forbids
tracker writes. Failed/uncertain/crashed delivery remains pending and stopped;
reconciliation may find the exact marker but never blindly repeats POST. There is
no installed notification service, live configuration or automatic delivery command
introduced here. Provider-enforceable paid ceilings/accounting, gate application,
fresh proof and live activation remain prerequisites; offline tests are not a pilot.

## Board supervisor observations

`GET /api/supervisor?offset=0` returns a version-1 `observation-only` envelope with
`generatedAt`, `offset` and registered `projects`. A project has `name`, `state`
(`known` or `unknown`), the same version-1 CLI `status` page, and observed-only
`outcomes`/telemetry diagnostics when available. Only GET and a single nonnegative
safe integer `offset` are accepted; paths, project selection and controls are not.
Success, validation/method errors and observation failures are all `no-store`.
Missing/corrupt journal or unavailable host CLI is **UNKNOWN**, not zero budget,
healthy state or approval. Standalone Board copies without the CLI remain unknown.

The HTTP Board adds a compact supervisor/incident section with explicit human
questions/next actions, mode, holds and a plain-text expandable status page for
proposal/review, safe evidence references, configured/charged/known-or-unknown usage,
cancellation limitations and host-confirmed progress. Previous/next buttons page
128 retained records per collection with explicit omissions; compare revisions.
The page reads once on opening and on explicit observation refresh/page navigation;
file snapshots/evidence pages do not request supervisor data. Nothing starts a model,
review, repair, tracker delivery, mode change, resolution or journal on read. The
Board is never admission authority. See [supervisor Board contract](supervisor.md#board-observation-and-outcome-costs)
and [outcome telemetry](telemetry.md#supervisor-outcomes-and-cost-attribution).

## Board readiness

The Board shows stored readiness once per registered project, even before its first run. The notice is separate from historical execution stops. It shows project checks and explicitly attributed ticket-input, ticket-workspace and sandbox checks, with phase, operation, safe path/error, observation time and identity, next actor/action and automatic recheck policy. An unattributed ticket/sandbox check is not a project hold. A later ready observation removes the current failure notice without rewriting old run records or evidence.

`GET /api/readiness` is a separate no-store JSON snapshot `{ generatedAt, projects, reason? }`. Each project has its registered `name`, canonical `root` and shared-store `observation`. Requests cannot select filesystem paths or another project's report. The existing `/api/runs` response remains `{ runs: [...], generatedAt }`; its run array and card semantics are unchanged. GET assembly no longer reconciles dead processes or reads agent-log excerpts. Explicit log/evidence commands remain separate.

The page polls readiness every ten seconds with at most one readiness request in flight and pauses in hidden tabs. Polling reads bounded stored data only. It does not probe, launch a workflow, fetch tracker input, write state or repair anything. `board.html` contains an additive timestamped `readiness` bootstrap alongside runs. File snapshots and evidence pages make no readiness requests.

Missing, pending, invalid, stale or unavailable observations are unknown, not healthy. The Board identifies the stored runtime/config/context but does not load project configuration to prove that identity is still selected. A recent `ready` observation is not launch authorization. Report producers must supply safe fields, not raw transcript text, credentials or setup commands. All fields render as plain text. See the [Board projection contract](ticket-readiness.md#board-projection) for bounds and attribution limits.

## Configuration explanation

`factory config explain [--project <name|path>] [--json]` validates v2 configuration, instructions and the selected runtime without launching it. A registered name selects its root; an explicit path selects that path, even if unregistered. Without `--project`, it selects the innermost registered root containing the current directory, or searches ancestors for `.factory/factory.toml`. This differs from run and dispatch, which require registered checkout resolution. JSON output has version 1, normalized settings and source attribution, canonical project and config paths, config and instruction hashes, runtime identity and Factory model policy. Setup commands and instruction bodies are not printed. The command reads and hashes local files only: it does not prepare a runtime, access the network, acquire leases or write files. A complete project override reports configured intent and validated identity, but its actual models and behavior are opaque. Invalid inputs exit 1 with sanitized diagnostics; successful validation exits 0. This does not check tracker, image, credentials or service availability. Configuration aliases are rejected, and instruction aliases must resolve to Markdown outside secret paths before any content read. Factory model policy is reported only when its selected inventory hash matches the CLI's known policy bytes; otherwise it is unknown with a warning, never inferred by executing the module.

## Selection explanation

`factory selection explain <ticket> [--project <name|path>] [--json]` explains configured selection without starting work.

```sh
factory selection explain 42 --project <name-or-path>
factory selection explain 42 --project <name-or-path> --json
```

This command requires a positive ticket number and a registered checkout. It validates v2 configuration and the complete selected runtime, then uses Factory-owned native host tracker reads. It never imports custom project executables, creates labels, runs analysis or writes state. Unlike `config explain`, it is not offline and needs existing tracker access.

The result separates configured selection eligibility from execution holds. `eligibility` is `selected`, `not-selected` or `unknown`, with structured reasons, effective settings/source attribution and selected workflow identity. Open child Tasks can inherit eligibility from a selected parent; a parent with children is a container rather than an executable work unit. Ticket-local exclusion and closed-child rules still apply. Failed or incomplete tracker reads are unknown, not proof that a filter excluded the ticket. Selected and not-selected results exit 0; unknown exits 1. Invalid arguments/configuration/runtime/project selection also fail.

JSON includes `source`, `workflow`, `settings`, `eligibilityScope`, `eligibility`, `reasons`, `inheritedFrom` and `executionHolds`. Recorded run/assessment facts are historical only. Capacity, conflicts, prerequisites and admission are not re-evaluated. A complete project override reports configured selection intent with opaque actual behavior, not a guarantee of what its custom dispatcher would select. Selection explanation never authorizes execution.

## Project asset diagnostics

```sh
factory update --dry-run --project <name-or-path>
factory update --apply --project <name-or-path>
```

Both forms validate the project's v2 data and report project-owned `factory.toml`, `.env.example`, `.gitignore` and `factory-dispatch.sh`. Existing assets are never modified; absent assets are never created by update. `--apply` is retained as a supported command form, not permission to repair executable copies or overrides. No automatic v1 migration, partial workflow merge or image rebuild occurs. Explicit project changes belong to the owner; shared runtime publication uses `factory install`, and custom code follows [complete override maintenance](../orchestrator/ADAPTING.md#complete-project-workflow-override). Historical copy drift remains separately available through `factory workflow status`.

## Local observations

`factory telemetry export [--project <name|path>] [--ticket <iid>] [--since <ISO-8601>] [--format json|jsonl]` exports append-only local execution and explicit-control observations. JSONL is the default, with metadata first. The command writes only stdout, does not reconcile state or take writer locks, and reports coverage as `observed-only`. Missing history is not proof of inactivity. See [local execution observations](telemetry.md) for the event schema, supported controls, unknown attribution, diagnostics, retention and runtime upgrade requirements.

The sections below document the scheduler, recovery and ticket contracts as well as installation and project commands.

## Goal

Factory provides one installed operator command for project execution, scheduling, recovery and observation. Installation records ownership; uninstall removes the services and artifacts in its manifest, preserves projects, and refuses unsafe runtime removal. Unrelated or untracked services are never removed merely because their names match.

## Principles

- **One install point.** Code, config and state each have one home (see Layout).
- **The manifest is the source of truth.** Every file, unit or agent Factory creates is recorded in `manifest.json` at the moment it is created. Uninstall removes what the manifest lists and nothing else. It never guesses by name patterns.
- **Idempotent.** Running `factory install` twice leaves the same result.
- **Delivered end to end.** Installation, service ownership and uninstall form the completed first slice; later commands use the same ownership boundaries.
- **No surprises on uninstall.** Config, run history and `.env` files are kept unless `--purge` is passed. Projects are never edited.

## Surface

```
factory install              set up the CLI, write the manifest (the bootstrap script runs this)
factory doctor [--project <name|path>] [--probe-filesystem] [--json]   passive diagnostics or explicit owned filesystem probes
factory update               report project-owned data (--dry-run and --apply do not repair files)
factory workflow status      compare an explicit source, invoking/installed apps and registered project copy; read-only (--json)
factory uninstall            stop and remove everything in the manifest
    --dry-run                show what would go, touch nothing
    --purge                  also delete config, run state, evidence, images
    --keep-state             (default) keep config and run history

factory init                 create minimal project data and register the checkout
factory project add|ls|rm    the list of projects Factory looks after

factory dispatch             one pass (--dry-run, --max N, --whole-issues)
factory run <ticket>         run one ticket now
factory retry <ticket>       clear a non-batch failed run's record so the next pass retries it
factory telemetry export    read-only local event export (--project, --ticket, --since, --format json|jsonl)
factory status               board service, scheduler health and timings, and every run's stage (--json)
factory logs [ticket] [-f] [--recovery]   a run's (or with --recovery a repair's) log file (newest without a ticket; -f follows)

factory recovery status --project <name>   project recovery state, attempts and reports (--json)
factory recovery reset --project <name>    reset recovery budget and confirmation; launches nothing
factory recovery review [--confirm] [--project <name|path>]   inspect or explicitly confirm a complete project override
factory schedule on|off [--project <name|path>]   the scheduler, or one project's opt-in (Linux/macOS)
factory schedule status [--project <name|path>] [--json]   timer, tick, and why each project would or would not run
factory clean [--dry-run] [--project <name|path>] [--json]   delete merged, clean local Factory branches and their worktrees
factory board start|stop|status             the always-on board; status prints its URL
factory config explain       read-only effective configuration and runtime identity (--json)
factory selection explain <ticket>   tracker-backed configured selection explanation (--json)
factory ticket comment|sync|verdict|archive|archived|show|restore   journal controls and read-only inspection; see ticket journal
```

Only commands that list `--json` in their syntax accept it.

## Read-only workflow identity report

```sh
factory workflow status --source /path/to/factory --project my-project
factory workflow status --source /path/to/factory --project /path/to/project --json
factory workflow status --source /path/to/factory --docker-socket /run/user/1000/docker.sock --json
```

`--source` is required and must name a Factory source directory with `cli/src/scaffold.mts` and `orchestrator/`. It is never inferred from an install ledger. `--project` uses the existing registered-name/path/worktree resolution. Without it, the current checkout must be registered. Selection does not require valid project configuration, so missing workflow files and malformed TOML can still be reported. An explicitly named registered but missing checkout is reported as missing.

The invoking application and `Paths.app` installed application are separate observations. A symlink install reports `linked` and its canonical target. A regular installed directory reports `copied`. A commit is shown only if Git identifies that exact directory as a checkout root. Copied apps have no invented commit or release version, even when `scaffold-history.json` recognizes a historical blob. Unavailable commit/dirty facts are `null` in JSON and `unknown` in text. `dirty` is local Git worktree status, not a compatibility assessment. No refs are fetched.

### Version-1 JSON contract

The top-level `version` is `1`. These are the report sections:

| Field | Content |
| --- | --- |
| `source`, `invokingApp` | `path`, `canonicalPath`, `status`, `linked`, `commit`, `dirty`, `workflowDigest`, `inventory` |
| `installedApp` | Same identity fields, `status` of `copied`, `linked`, `missing` or `unknown`, plus `files` with `againstSource` of `same`, `different` or `unknown` |
| `projectCopy` | Same identity fields for `.factory`, registered `root`, plus `files` with independent `againstSource` and `againstInstalled` classifications |
| `capabilities` | `schedulerCopy`, `recoveryWorkflow`, `recoveryReview`, each `{state, reason, evidence}`, and a compatibility `limitation` |
| `image` | `configuration`, local `socket`, and `inspection` |
| `limitations` | Explicit limits of the collected evidence |

Inventory entries are `{path, status, sha256}`. Status is `present`, `missing`, `not-regular` or `unknown`; unavailable hashes are `null`. Only the sorted `scaffoldSources` allowlist is inventoried, including the orchestrator/board files, profiles, entrypoint and prompt templates. No arbitrary directory traversal, `.env`, auth files, installed dependencies, Git objects or runtime state enters the content digest. Internal inventory symlinks are not followed.

`workflowDigest` is SHA-256 over UTF-8 `JSON.stringify` of `[path, status, sha256]` rows, sorted by relative path in codepoint order. Missing-file markers are part of this encoding. It identifies selected content, not a release. Source/app paths use the source layout; project paths use the scaffold layout, with rendered settings. Do not compare a project digest directly to an app digest to infer drift. Use the per-file comparisons instead. Source and app digests are directly comparable because they use the same inventory.

Historical project-copy diagnostics use read-only `classifyInventory`: `current`, `missing`, `outdated`, `modified`, `project`. `outdated` requires an exact historical blob match, not a guess that a differing file is old. These comparisons do not select the active workflow or authorize a hand merge. An unavailable comparison is `unknown` with a reason, not `current` or `missing`. Source and installed comparisons use their own histories. This differs from `factory update`'s data-only `classifyCopy`; update does not repair executable copies or overrides. The report never calls `applyCopy`.

### Observations, not compatibility certification

The capability states are `met`, `blocked` and `unknown`. Scheduler observation validates the complete selected workflow, private dependencies and executable dispatch entrypoint. Recovery workflow observation uses the same complete inventory. Factory-mode recovery trusts the validated installed bundle without per-project review. Project-mode review compares the selected mode/root, source identity and dependency hashes to the host-owned review record; edits invalidate review. Missing project reviews block that observation; malformed/unreadable records stay unknown. Unreadable or non-regular legacy copy inventory entries remain unknown diagnostics. These observations do not certify arbitrary custom workflow behavior or authorize an update, review or schedule change.

Image configuration comes from validated v2 TOML through `loadTomlConfig`. Missing, v1, invalid or unreadable TOML is `invalid-config`; only v2 configuration is supported, with no legacy fallback. Project modules are never executed to discover settings. Dispatch, direct runs, selection, refresh and recovery use the same v2 configuration authority. Factory derives Pi, high thinking and role models from `agent.family`; ticket descriptions select implementation tiers, defaulting to Mid. See [project configuration](project-config.md).

Image inspection sends only `GET /images/<encoded-reference>/json` to the local Unix socket. The default is `/var/run/docker.sock`; `--docker-socket` must be an absolute local path, not a URL. Remote `DOCKER_HOST` and Docker contexts are ignored. The request has a total 3-second deadline and a 1 MiB body limit. A 404 reports `missing`; inaccessible sockets, daemon errors, malformed/oversized bodies and timeouts report `unknown`. Successful inspection retains only image ID, RepoDigests, OS, architecture and configured user. It excludes image Env, labels and daemon error bodies. Missing optional identity fields remain absent in JSON and unknown in text.

A valid report exits 0 even with drift, blocked checks, invalid configuration or unknown image facts. Bad arguments, an invalid source directory, unregistered project selection or inability to construct a report exits 1. Collection and formatting create no directories or metadata and do not run doctor, dispatch, service managers, tracker/auth commands or verification probes. They never pull, build or run images. This command is diagnostic, not a deployment or shared-runtime migration step.

## Layout

| Path | Holds |
| --- | --- |
| `~/.local/bin/factory` | the command (a symlink into the app dir) |
| `~/.local/share/factory/app/` | the code: `cli/`, `board/`, `orchestrator/`, `skills/` |
| `~/.local/share/factory/manifest.json` | installation ownership ledger |
| `~/.local/share/factory/runtime.json` | installed runtime descriptor |
| `~/.local/share/factory/runtimes/` | content-addressed runtime bundles and leases |
| `~/.config/factory/` | config, project list, per-project env files |
| `~/.local/state/factory/` | run records, evidence, logs |
| `~/.config/systemd/user/factory-*` | units (Linux) |
| `~/Library/LaunchAgents/com.factory.*` | agents (macOS) |

Install warns about detected old Sandcastle services and directories. It does not adopt them.

## Timers

Decided: one `factory-tick.timer` that walks the project list, instead of one timer per project. Reasons: `schedule on|off` is a single switch, uninstall removes one unit, and the shared run cap is enforced in one place. Per-project pause is a flag in the project list, not a unit. Global state is the timer's state in the service manager, not a Factory file. Implemented on Linux; see "Slice four: the Linux scheduler". launchd has no completion-relative timer, so on macOS the single "timer" is one launch agent, `com.factory.tick`, whose supervisor keeps the same cadence itself; see "Slice four: the macOS scheduler".

## Language

Implemented in Node and TypeScript, with shell bootstraps where needed. The repo requires Node 26.0.0 or newer. Node runs `.mts` files directly through built-in type stripping, so there is no application compilation step. The selected workflow uses its private locked runtime dependencies; installation prepares those separately. See [execution context](execution-context.md) and [testing](../TESTING.md).

## Manifest

`~/.local/share/factory/manifest.json`, written atomically (write to a temp file, then rename).

```json
{
  "version": 1,
  "installedAt": "2026-11-09T12:00:00Z",
  "platform": "linux",
  "entries": [
    { "kind": "file",    "path": "/home/u/.local/bin/factory" },
    { "kind": "dir",     "path": "/home/u/.local/share/factory/app" },
    { "kind": "systemd", "unit": "factory-board.service", "path": "/home/u/.config/systemd/user/factory-board.service" },
    { "kind": "launchd", "label": "com.factory.board", "path": "/Users/u/Library/LaunchAgents/com.factory.board.plist" }
  ]
}
```

Rules:

- An entry is added after the thing is created, and before the next step runs. A crash mid-install leaves a manifest that matches reality.
- Uninstall processes entries in reverse order. Units are stopped and disabled before their files are deleted.
- A missing path is not an error. It is reported as already gone.
- Uninstall refuses to delete a path outside `$HOME`.

## Uninstall behaviour

1. Read the manifest. If it is missing, report that and list any discovered `factory-*` units and `com.factory.*` agents, but delete nothing. There is no `--force` escape hatch; untracked artifacts require separately reviewed manual cleanup.
2. Stop and disable every `systemd` and `launchd` entry. Reload the manager afterwards (`systemctl --user daemon-reload`).
3. Delete the unit and agent files.
4. Delete the app dir and the `factory` symlink.
5. Config, state and `.env` files: keep by default, delete with `--purge`. `--purge` also removes Docker images Factory built (identified by a label, `factory.managed=true`).
6. Never edit a project. List each registered project's `.factory/` and print the command to remove it.
7. If linger was enabled (`loginctl enable-linger`), print a note. Factory does not undo it.
8. Delete the manifest last.

`--dry-run` prints steps 2 to 8 as a list and changes nothing.

## Roadmap

The first five slices are complete in source. Completion here does not mean a particular machine has installed the latest runtime, migrated its configuration or enabled scheduling. Operator deployment and live smoke checks remain separate actions.

| Slice | Status | Delivered behavior |
| --- | --- | --- |
| 1. Installation and Board service | Complete, [#1](https://github.com/markdlabrecque/factory/issues/1) | `install`, `doctor`, `board start|stop|status`, ownership manifest and safe `uninstall`, with Linux and macOS service adapters. |
| 2. Project registration and initialization | Complete, [#2](https://github.com/markdlabrecque/factory/issues/2) | `project add|ls|rm` and `init`. Current init creates data-only v2 configuration and environment assets; see [project configuration](project-config.md). |
| 3. Manual execution and observation | Complete, [#10](https://github.com/markdlabrecque/factory/issues/10) | `dispatch`, `run`, `retry`, `status` and `logs`, using the selected complete runtime and explicit project context. |
| 4. Scheduling and self-recovery | Complete, [#30](https://github.com/markdlabrecque/factory/issues/30) | One completion-relative scheduler on Linux/macOS, project opt-in, rotating priority, atomic admission, timing/health reports and bounded recovery with independent verification. See [self-recovery requirements](#slice-four-self-recovery-requirements) and the scheduler contracts below. |
| 5. Project assets and ticket journal | Complete, [#85](https://github.com/markdlabrecque/factory/issues/85), [#98](https://github.com/markdlabrecque/factory/issues/98) through [#103](https://github.com/markdlabrecque/factory/issues/103) | `update --dry-run|--apply` now report project-owned data without modifying it. Merged-work reconciliation, safe local cleanup, and ticket comments, sync, verdict correction, archive, show and restore are implemented. See [ticket journal](#slice-five-ticket-journal). |
| 6. Interactive attach/steer | Planned, [#216](https://github.com/markdlabrecque/factory/issues/216); production integration not implemented | Per-project opt-in for interactive Pi implementation through herdr-core; noninteractive remains the default. CLI attach/steer and read-only status/Board visibility. Explicit hand-back, truthful exit propagation and exact-owned orphan cleanup precede rollout. Independent verification and host delivery gates remain authoritative. |
| 7. Use `.factory` for new projects | Complete in source and offline acceptance | Config, patched runtime SDK, worktrees, artifacts and recovery agree. Tracked image/environment assets use `.factory`; obsolete copied modules are retired. Old `.sandcastle` and mixed layouts are refused without conversion. [Acceptance evidence and limits](../TESTING.md#supported-layout-acceptance) distinguish source readiness from live rollout. |

### Delivered follow-up features

- The live Board uses the approved per-ticket stage tracker, ticket stats and one latest-ten Shipped section, with light/dark/system appearance, reduced-motion support, evidence pages and in-place ten-second run polling. File snapshots remain static. See the [Board design and production behavior](board-design-prototype.md#promotion-to-the-board-template).
- Existing PR/MR delivery can continue after required checks become ready, under fresh proof, policy, identity and exact-head merge gates. See [existing-delivery follow-through](#existing-delivery-follow-through).
- Recovery preserves deferred work, refreshes analysis before charging, tries another candidate after a ticket-local refusal and reports stops with explicit resumption guidance. See the recovery contracts below.
- V2 project data, additive role instructions, fixed family/tier model policy and complete shared or project-owned runtimes replace copied partial workflows. See [project configuration](project-config.md) and [execution context](execution-context.md).
- Complete frozen child/parent ticket input, host filesystem gates, actual-user sandbox probes, passive CLI/Board readiness and explicit doctor probes are implemented. See [ticket readiness](ticket-readiness.md) and [image readiness](image-readiness.md).
- Local execution events and read-only telemetry export are implemented. See [telemetry](telemetry.md).

### Planned and deferred work

The [herdr-core spike](research/interactive-agents-herdr-core.md) supplies the adoption decision for slice 6, not a production integration. The standard workflow remains noninteractive Pi until that slice is delivered. Completion hand-back, exit propagation, orphan cleanup, initialization and compatibility with the current Pi workflow are slice 6 work. Reboot recovery and a person's real terminal remain untested. The [slice 6 epic](https://github.com/markdlabrecque/factory/issues/216) records the implementation plan and agent-sized tasks. Analysis, recovery and verification stay noninteractive; writable browser terminals and process resurrection after holder loss/reboot are out of scope.

A dedicated recovery Board interface is deferred. Recovery reports and reset are available through CLI commands; passive Board readiness does not provide recovery controls.

---

# Slice five: ticket journal

<!-- Ticket verdict and archive commands preserve raw run records; board/tickets.mts shares admission-locked validation with the board endpoint. -->
The shared store for manual ticket metadata (#98, `board/journal.mts`), from the slice 5 plan: comments, verdict corrections and archive state. `factory ticket comment|sync|verdict|archive|archived|show|restore` (#99-#102) and the board's Archive button and corrected-verdict display (#103) build on it; all listed commands and the board controls are implemented. Shipped/history cards expose an X button named "Archive ticket", hidden in file snapshots. It calls `POST /api/projects/<encoded-tracker-project>/tickets/<iid>/archive` with `x-factory: 1`. The server re-reads eligibility under the admission lock and refuses active or queued work with a JSON error. The card stays until success, and a failure is shown on the card for retry. Successful responses identify the archived execution, so a delayed response cannot hide a newer run loaded by polling. The tooltip explains that run data, logs and evidence are preserved. Effective verdict badges say "corrected" when manual, with the original verdict in their tooltip. Archive browsing and restore remain command-only. Journal read failures fall back to the raw result for presentation, so damaged manual metadata cannot interrupt stage updates or evidence access. Mutations still fail closed. Verdict and show commands validate the raw record's tracker project and ticket before using its run identity.

- **Storage.** `<state>/journal/<key>.json` (`keyFor(iid, TRACKER.project)`, folder 0700, files 0600), `{version: 1, project, iid, events}`. It is a subfolder, so the run-record scans (`readRuns`, `projectRuns`) never see it, and run records are never written by it. A file naming another project or ticket (two names that sanitize to one key), a corrupt file and an unknown version fail closed and are never overwritten. A ticket with no journal projects exactly as its run record reads.
- **Events** are only appended: a UUID `id` (the stable tracker marker), `kind` (`comment`, `verdict`, `archive`, `restore`), `project`, `iid`, `at`, `actor`, and `run`, the run identity it applies to (`runIdentity`: `execution:<executionId>` for new normal admissions, `started:<startedAt>` for legacy/manual runs; recovery retains the execution it repairs). `comment` has `text`; `verdict` has the explanation in `text` and `verdict: {from, to}`, `from` being the effective verdict before (taken under the lock) and `to` `PASS` or `FAIL` (`pass`/`fail` normalized). An empty comment or explanation, any other verdict, or a missing tracker project is refused before anything is written.
- **Projection** (`projectTicket(journal, run)`): `original` is the run record's verdict, `verdict` the latest correction for this run or else the original, `correction` that event; `archived` holds while the latest archive or restore event is an archive of this run; plus every comment and correction and the events not yet delivered. A new execution inherits neither a correction nor an archive. Archiving or restoring twice is a no-op (`setArchived` reports `changed: false` and writes nothing). Archive and restore are never posted.
- **Serialized writes.** Each mutation re-reads the journal under `<key>.lock` (created complete and hard-linked into place, naming its holder's pid and start identity, taken over only when that exact process is gone, never by age) and replaces the file durably (temp file, fsync, rename). Concurrent writers from several processes keep every event.
- **Delivery.** Comments and corrections start `pending`. `beginDelivery` gives one poster a token and marks the event `posting`, refusing another while that process lives; `finishDelivery` with that token records `delivered` with the tracker's comment id, or the error as `pending` (not posted) or `uncertain` (may have been posted). After an `uncertain` attempt or a poster that died while `posting`, the next `beginDelivery` returns `check: true`: search the tracker for the event's marker before posting again (`factory ticket sync`, #100).

- **`factory ticket verdict <ticket> --verdict pass|fail --message <explanation>`** requires an existing run and a non-empty explanation. `correctVerdict` saves one correction event with the previous effective verdict and current run, then `deliver` posts one manual-correction comment with the previous/new verdict, explanation, run and marker. The original verdict and execution stage stay untouched. Failure exits 1 with "saved locally; sync pending"; `ticket sync` retries the same event.
- **`factory ticket archive|restore <ticket>`** changes journal state only. `board/tickets.mts` exports `archiveTicket(dir, {project, iid}, archived, actor)`, returning `{changed, event?}`. It re-reads the raw run under `withAdmission`, verifies ticket identity, and for archive requires stage `done` and no live claim. This matches the board history group; stopped, waiting, queued and active work is refused. Restore is allowed at any stage. Repeats append nothing. Use this helper from the board endpoint rather than the unchecked journal primitive. Lock order is admission then journal. It never calls a tracker.
- **`factory ticket archived [--json]`** lists this project's currently archived runs, including original/effective verdict and archive time. **`factory ticket show <ticket> [--json]`** works while archived and shows run, original/effective verdict, archive state, comments, corrections, full history and pending/error delivery. A comment-only ticket is also readable. All ticket commands use the standard registered checkout or `--project <name|path>` resolution. Comment accepts `--message` as an alternative to positional text.
- **Board projection.** `buildBoardData` alone excludes archived cards from lists/counts and exposes `originalVerdict`, effective `verdict` and `manuallyCorrected`. `readRuns` remains raw for dispatcher/evidence access. Normal admission sets `executionId` even when its lifecycle start timestamp is retained. The selected runtime includes `journal.mts`; project-mode recovery review covers it as part of the complete inventory.
- **`factory ticket comment <ticket> <text> [--project <name|path>]`** (#99, `cli/src/commands/ticket.mts`). Saves the comment (`addComment`, with the current run's identity when the ticket has a run record) before any tracker call, then takes it with `beginDelivery` and posts `text` + `markerFor(id)` (`<!-- factory-journal:<id> -->`) through `gh api --hostname <host> -X POST repos/<project>/issues/<n>/comments` or `glab api --hostname <gitlabHost> -X POST projects/<encoded project>/issues/<n>/notes`, kind and host read from `.factory/factory.toml`. `finishDelivery` records `delivered` with the returned comment id; `pending` when the CLI could not start or the config names no host; `uncertain` when the CLI ran but failed or returned no id. Exit 0 when posted, 1 when saved but not posted.
- **`factory ticket sync [ticket] [--project <name|path>]`** (#100, `ticketSync` and `deliver` in `cli/src/commands/ticket.mts`; `ticket comment` posts through the same `deliver`). For each journal of the project (`<state>/journal/<key>--<n>.json`; a file that belongs to another project is skipped) or the one ticket named, each comment and correction not `delivered` is taken with `beginDelivery`. When it returns `check: true`, the ticket's comments are listed read-only (`gh api --hostname <host> --paginate repos/<project>/issues/<n>/comments?per_page=100`, or `glab api ... --paginate projects/<encoded>/issues/<n>/notes?per_page=100`; the concatenated page arrays are parsed) and a comment containing `markerFor(id)` is recorded as `delivered` with its id, without posting; a search that fails records the event `uncertain` again and posts nothing. Otherwise, or when not found, it posts `bodyFor(event)`: the text, with a correction prefixed `Manual verdict correction from X to Y.` and its run reference, and the marker. Busy events (a live poster) are skipped. Exit 0 when nothing is left undelivered, 1 otherwise.

Tests: `board/journal.test.mts`, `cli/test/ticket.test.mts`.

# Slice four: self-recovery requirements

Recovery uses the selected complete workflow. Factory mode needs no per-project review; project mode requires a current host-owned review. The following sections describe the current recovery contracts.

The implemented recovery workflow handles eligible jammed work without requiring a human to delete run state or branches:

- Reuse the existing dispatcher timer. After normal dispatch, require the same project jam on two consecutive completed passes: eligible queued demand and no active ticket runs.
- Include ready stopped tickets and unresolved dependency holds. Respect explicit exclusions, open PRs awaiting merge, progressing prerequisites and shared-capacity limits.
- Run at most one recovery agent per project inside Docker, using the family's Factory-policy Large model (`AGENT.model`). Make the smallest necessary repair on the affected ticket's branch, preserving commits, dirty worktrees and evidence. Stop on ambiguous branch/worktree ownership.
- Give the repair agent 15 minutes after container readiness. Setup, independent verification and delivery retain their normal limits. Cancel timed-out repair processes, preserve work and count the attempt as failed.
- Require normal separate verification and delivery after repair. Host services, credentials, other tickets' branches and remote branch deletion remain outside the helper's authority; it does not merge PRs.
- Allow two repair attempts per unchanged jam episode. Reset only after independently verified delivery progress by affected work, relevant human requirements/label changes, or explicit human reset. The helper's own activity and unrelated queue/base changes must not renew the budget.
- Add project-scoped `factory recovery status` and `factory recovery reset`. Reset refuses active recovery, preserves ticket work/evidence and leaves reevaluation to the normal timer. Keep it separate from `factory retry`.
- Show confirmation, attempts and outcomes through `factory status`, repair logs through `factory logs`, and report/reset details through recovery status. Defer a dedicated recovery board UI.
- Require a complete, reviewed project override when project mode is selected. Owners maintain their customizations; Factory does not merge them automatically.
- If a repair requires updating the host's selected runtime or complete project override, report the action and stop. Do not automatically apply it to the host checkout or restart services.

# Slice four: recovery state

Durable record for self-recovery (#55, `cli/src/recovery-state.mts`). It only stores and checks; it never reads the tracker or launches anything. Since #61 the tick's jam confirmation ("Slice four: jam confirmation") feeds it.

- **File.** `<state>/recovery/<key>.json` per project (`~/.local/state/factory/recovery/`), where `key` is the first 16 hex digits of the SHA-256 of the canonical root, and the file repeats `root`. `{version:1, root, nextSeq, episode?, episodes, budgets, attempts, renewals, watch?}`. Transitions run under an exclusive `<file>.lock` and write temp-file + rename, mode 0600. Missing means empty. A malformed file, or one naming another root, is reported and never overwritten; no attempt can start from it.
- **Episode and confirmation.** A jam is identified by its affected tickets (sorted iids). `observePass` takes only completed dispatcher passes, each counted once by its pass id. The same jam on two consecutive completed passes (`CONFIRM_PASSES`) is confirmed. A pass with a different jam ends the episode (`changed`) and starts a new one; a pass with no jam ends it (`cleared`). Ended episodes are kept in `episodes`. Since #75 a pass can carry the project's admission activity `generation` ("Slice four: launch admission"): a pass at a different generation than the episode's ends it (`changed`) and starts over, so a normal launch between two passes breaks a pending confirmation, and `attemptProblem` refuses an attempt on a jam confirmed at an older generation.
- **Attempts and budget.** `beginAttempt` needs a confirmed episode that includes the ticket, no other attempt running in the project, and budget left; it records a `running` attempt and spends one of the ticket's two attempts (`ATTEMPT_LIMIT`). It is idempotent by attempt UUID: an attempt already recorded is returned without charging again, and `replay` applies an attempt the admission record already admitted (#75) without rechecking it. `finishAttempt` records `repaired`, `failed`, `timed-out`, `blocked` or `interrupted`, with optional reason, log and report paths; the budget stays spent. Budgets are per ticket and survive the episode ending, so the helper's own activity and unrelated queue changes never renew them.
- **Renewal and reset.** `renewBudget` restores one ticket's two attempts after verified delivery progress by that ticket (`progress`) or an attributable human requirement change (`requirement-change`). `resetRecovery` is the explicit project reset: refused while an attempt runs; ends the episode (`reset`), so confirmation starts over on later passes; renews every ticket's budget; keeps history; launches nothing.
- **Tracked renewal** (#56). `watch` keeps, per ticket, the last observed requirement fingerprint and verified delivery: `{seenAt, content, labels, delivery?}`. `observeTicket` takes the ticket's current `content` (the dispatcher's `unitHash`: title, description, parent and comments, leaving out Sandcastle's own and system notes), its `labels` minus those Factory writes itself (the `ready` labels, `needs-human`, the done stage), and `delivery` from `deliveryMarker(run)`: `delivered <mr>` or `merged <mr>` for a `done` record whose verifier passed and whose branch was delivered, nothing for a stopped, failing, unpushed or reserved one. The first observation only sets the baseline. A changed content hash or label set renews a spent budget as `requirement-change` (detail names the change, e.g. `labels +model:opus -model:sonnet`); a new delivery marker renews it as `progress`. Unchanged observations, label order, a repeated delivery and the helper's unverified work renew nothing; a missing marker keeps the last one; an unspent budget only moves the baseline. Since #61 the jam confirmation observes, after each completed scheduled pass, every ticket the dispatcher reports (jammed, or still ready with a stopped or done run).
- **History.** `episodes`, `attempts` and `renewals` keep the newest 100 entries each (`LOG_LIMIT`) for reports. The per-ticket `budgets` counters, not the history, decide whether another attempt is allowed.

<!-- Recovery validation is read-only; typed ticket refusals alone permit another candidate in a confirmed pass. -->
# Slice four: resuming recorded work

A repair continues the affected ticket's own work (#59, `cli/src/recovery-workspace.mts`). `resumeTarget(root, run)` reads the ticket's run record and the project's Git state (local refs, origin refs as last fetched, `git worktree list`; no network) and returns the branch, its tip, the evidence folder and any worktree to reuse, or the reason the attempt must not start. It is read-only: it never creates, deletes, checks out or prunes anything. The recovery launcher (#60, `launchRecovery`) calls it before `claimRecovery` and passes the accepted branch on, with the ticket's ownership receipt (#75, below).

- **Accepted.** The record names an existing base commit or branch. The branch the record names, shaped `<ticket>-<slug>` as `main.mts` creates it, existing locally, with no other local `<ticket>-*` branch. An origin copy is fine when the local branch already contains it. The branch may be checked out in at most one worktree, inside Sandcastle's worktree folder (`<root>/.factory/worktrees/`) and present on disk; its uncommitted and untracked files are listed so the repair keeps them. With no worktree, Sandcastle checks the branch out afresh. A recorded evidence folder must be exactly the ticket's own `<root>/.factory/evidence/<ticket>` or `<root>/.factory/evidence/<ticket>/<executionId>` with a valid recorded execution UUID. Missing evidence keeps the existing absent-evidence behavior; a missing field defaults to the ticket root. Execution identity comes from the saved run, not a guessed basename or the recovery attempt/ownership receipt UUID. Lexical traversal, foreign tickets/executions, arbitrary descendants and escaping or dangling symlink aliases are refused. The validated directory is carried into the attempt record as `previousEvidence`, without moving evidence or rewriting the saved run's identity.
- **Refused as ambiguous ownership.** No recorded branch (recovery never creates or guesses one, or restarts from scratch); a recorded branch that is not this ticket's or no longer exists (a branch only on origin is returned with `remoteOnly` instead; see below); a second local branch for the ticket; an origin copy with commits the local branch lacks; the branch checked out in the project's own checkout, in a worktree outside Sandcastle's folder, or in a registered worktree whose folder is missing; another ticket's evidence folder.
- **Ownership receipts** (#75, `orchestrator/ownership.mts` in the selected runtime). `<state>/ownership/<projectId>/<ticket>.json` (folders 0700, file 0600, temp file + fsync + rename), with `projectId = sha256(realpath(projectRoot) + "\0" + trackerKind + "\0" + trackerHost + "\0" + trackerProject)`, holds `{projectRoot, gitCommonDir, ticket, branch, base, worktreePath, runId, creationIntent: {branch, worktree, at}, branchSha?, worktreeAt?}`. It is written before anything is created (a normal `main.mts` run before Sandcastle creates its branch and worktree, `runId` being its launch claim token; the launcher before it adds a worktree or creates a branch from origin, `runId` being the attempt UUID), and the identities are filled in as each step completes. With a receipt, `resumeTarget` also requires the same project root and Git common directory, ticket and branch, a branch that still contains the recorded `branchSha`, and a worktree at the receipt's `worktreePath`; an intent with no identity (a crash between the receipt and the creation) is reconciled from Git (`reconcile`, filled in by the launcher), or refused when the branch was never created. Without one (a run stopped before the upgrade), only the exact recorded branch is accepted, with at most the one canonical worktree (`.factory/worktrees/<branch>`) whose Git common directory is the project's; the launcher then writes the receipt (`adopt`). Receipts are never deleted, by `factory retry` or anything else. A receipt with an old or uncertain worktree layout is never rewritten or adopted by `.factory`. Run records, evidence paths and historical baselines are not translated. Already-owned exact-container cleanup and local settlement remain possible during a layout hold, using saved attempt identity, not new launch authority.
- **Remote-only branch** (#75, `fetchRecordedBranch`). When the recorded branch exists only on origin and no claim protects the ticket, the launcher records the intent, then asks origin for exactly `refs/heads/<branch>` (refusing when none or several refs match, since `ls-remote` matches by tail), fetches it into `refs/remotes/origin/<branch>` without `+` (a non-fast-forward update is refused, not forced), checks the fetched commit is the one advertised and contains the receipt's recorded commit, and creates the local branch with `git update-ref refs/heads/<branch> <sha> ""` (only if it does not exist). Then `resumeTarget` runs again.
- Tests: `cli/test/recovery-workspace.test.mts`, against disposable Git repos.

<!-- #150: normal and repaired delivery require fresh immutable host proof and unchanged requirements. -->
# Slice four: shared verification and delivery

Policy-1 delivery now requires the verifier's structured criterion report and a
host-only frozen proof (`orchestrator/verification.mts`). Both entrypoints bind the
execution, recovery UUID if applicable, recorded historical baseline, verified tip,
starting complete child/parent included-source hash, artifact hashes and runtime/workflow provenance after teardown.
Legacy PASS is never proof. Missing baseline or execution identity requires explicit
human review or newly established verification, not today's fetched base as a fallback.
Requirements/eligibility/claim changes refuse delivery; exact-SHA nonforced push and
remote confirmation precede delivery. Both built-in adapters can observe CI and external merges, but hold an open green PR/MR for an operator. Neither merge endpoint checks the target ref as a condition of mutation; a head SHA and a last-second GET do not prevent retargeting. Project owners must review custom prompts and helpers and renew project-mode recovery review when the selected identity changes. No continuation
loop, scheduler change or historical record migration is included.

Standard normal/recovery main additionally supplies the authenticated original
acceptance criterion IDs to the shared verifier. PASS requires one exact
`criterionId` per original criterion, with no omissions, extras or duplicates;
free-text `requirement` cannot substitute. Non-PASS diagnostic evidence remains
retained. Normal verification and active repair additionally require separately host-authorized
independent exact-candidate replay after their payload teardown. Repair replays after exact tip
import and binds the replay to the specific claimed attempt, even if the saved tip needed no
new commit. Verification retains an authenticated baseline/candidate chain and the
verifier's exact obligation-to-evidence links in version 3/policy 3 proof, revalidated
on shared proof reads and every immediate delivery authorization. Missing grant,
unknown/infrastructure replay, mismatched bundle or preparation and changed candidate hold
without push. A non-PASS verifier report remains diagnostic and does not start candidate
replay; accepting proof requires the exact original criterion inventory and a separate PASS.
Candidate execution consumes a separate capacity slot; no spare slot means hold. There is
no automatic grant, preparation command, retry or budget exemption. Inspect retained private
candidate handles and original baseline/custody with the trusted host preparer; never edit
receipts or approve from tracker/agent JSON. Recovery settlement retains the claim and charge
while candidate cleanup is uncertain; repair-container absence alone is insufficient.
Missing or mismatched browser, interactive or independently authorized manual evidence
holds even if every criterion ID is present and replay passes. Unclassified originals
require explicit preparation and independent reapproval, not an inferred evidence policy.
See [exact-candidate replay and its limits](acceptance-contract.md#exact-candidate-replay).

A repaired branch goes through the same hand-off as an implemented one (#58, `orchestrator/handoff.mts` in the selected runtime). `main.mts` calls it after its implementer, and `main.mts --recover` (#60) after its repair agent.

- **`runVerifier`** runs the independent verifier in the run's sandbox: `prompt.verify.md`, `AGENT.model`, one iteration, `TIP_SHA` set to the tip being verified. A verifier that commits, moves `HEAD` or leaves the worktree dirty is refused before anything is posted or pushed. First, `beginVerification` deletes an earlier `verdict.md` from the ticket's evidence folder and clears the record's `verdict`, `mr` and `mergedAt`, so on a reused record and evidence folder only this run's verdict counts and a stale PASS never reads as delivery (`deliveryMarker`). Other evidence is kept.
- **Behavioral comparison after repair.** `BASE_SHA` is the original recorded implementation base for full ticket scope, frozen proof and delivery. It is also the ordinary bugfix comparison. If it does not reproduce the reported defect during recovery, the verifier may use only the admitted attempt's saved `startSha` for the before check. Factory confirms exact commit objects, base → start → tip ancestry and the repaired HEAD in the private verifier workspace; a missing or inconsistent identity stops verification. Git replacement refs block the handoff before and after verification, and Factory checks the worktree against the raw repaired tip. The verifier reads the repair reports for the symptom, not as proof or revision authority. A reported code defect still needs independent before/after evidence even when the original ticket was a feature. The verifier records the exact before and after SHAs, explains its choice, runs the same assertion at both and restores the clean repaired tip. Missing files or unrelated failures are not reproduction; neither candidate reproducing the defect means non-PASS. The saved comparison does not narrow ticket scope, change any verification or delivery gate, or rewrite earlier verdicts.
- **`postAndDeliver`** posts the verdict and before/after media to the ticket, then only on PASS pushes the branch, lists conflicts with other live branches and calls the tracker's normal `deliver` with the same CI limits (`CONFIG.ciWaitMinutes`, `noPipelineMinutes`) and merge policy (`MERGE.auto`). It leaves the record `done` with verdict and PR, or returns the reason it stopped (no verdict, not PASS, push or delivery failed), which the caller records as `stopped`. A repaired branch (`origin: {kind: "repaired", attempt}`) says `Repaired by Factory recovery attempt N, then verified independently.` in the evidence comment and the PR; otherwise the text is unchanged.
- Host calls (board, tracker, git) are passed in, so the module imports no config, tracker or board file and is tested with fakes (`orchestrator/handoff.test.mts`). A custom project workflow owns the complete selected inventory.
- **Prerequisite recheck** (#75, `prerequisiteHold`). A recovery run calls it before verification and again before delivery with the dispatcher's analysis of the ticket (its manifest under `<state>/graph/`): every analysed requirement and implementer-reported blocker that names another ticket must be closed or merged into its base, so a prerequisite with a run in flight or an open PR holds the ticket (the attempt ends `unresolved`, nothing delivered). A missing or out-of-date analysis, or a tracker lookup that fails, is unknown and holds too. Normal runs do not call it.
- Not handled here: a preserved branch whose PR is already open (open PRs are not jams, so a recovery should not reach delivery with one), and merging (operator-only for these PRs/MRs). The attempt's outcome is recorded by the launcher (see "Slice four: bounded repair attempts").

# Existing-delivery follow-through

A verified branch can have an open PR/MR whose required checks are not ready when the initial delivery wait ends. The host stores a strict version-1 `delivery` checkpoint on the run, binding tracker kind/host/repository, PR/MR number and URL, source/base branches, exact head SHA, project/ticket/execution and host proof ID. States are `ci-waiting`, `operator-required` and `merged`, with a bounded reason code and observation time. Legacy PASS notes and PR URLs do not create a checkpoint or authorize continuation.

Only a non-dry scheduled dispatch with automatic merge enabled continues `ci-waiting` checkpoints. Manual dispatch, direct runs, dry runs and read-only refresh do not perform this continuation. Each pass considers at most ten waits, oldest observation first. It starts no implementer, repair agent or verifier, spends no recovery attempt, posts no new evidence comment and creates no replacement PR/MR.

Continuation takes a delivery admission claim and revalidates the frozen version 3/policy 3 PASS proof, authenticated replay and obligation evidence, the run's original acceptance admission binding, execution/branch identity, complete selected runtime inventory and normalized settings. Historical proof, even for the same SHA, holds for migration and fresh verification; no replay is started by the observer. It also requires unchanged local and remote head SHAs, current complete ticket/parent input, selection/eligibility, no exclusion or needs-human label, the same checked-out base, and live scheduler/project authorization through the trusted saved CLI/Node. Capacity and conflicting ownership can hold the observation. Current checks, review and merge restrictions still apply. The built-in tracker continuations only observe. Even with `merge.auto` set, a ready PR/MR requires an operator: the same source SHA could be retargeted before mutation.

One observation has a total 30-second deadline and at most 10 seconds per subprocess. Pending or missing checks and unknown tracker responses stay retryable on the same recorded PR/MR. Failed checks, identity/proof/settings changes, draft/closed PRs or merge restrictions can require operator action. An ambiguous merge response does not justify a second PR or a blind repair; the next eligible pass observes the same identity. Token-fenced completion discards stale observers. Only confirmed merge records completion.

Inspect the run through `factory status`, its logs and evidence. An `operator-required` checkpoint is not automatically retried as a CI wait. Preserve the branch and proof artifacts, resolve the named gate and obtain fresh verification or owner review when inputs changed. Recovery reset is not delivery authorization. See [verification contracts](#slice-four-shared-verification-and-delivery), [execution context](execution-context.md#frozen-inputs-and-proof) and [continuation tests](../TESTING.md#existing-delivery-continuation-tests).

# Merged-work reconciliation and local cleanup

Dispatch reconciles stopped, queued or waiting records whose recorded work merged outside Factory. With a host checkpoint, it observes that exact PR/MR identity; without one, the adapters can look up a merged change by recorded branch or ticket-title reference into the expected base. A closed ticket alone is not merge evidence. Dry runs report what would change. A live reconciliation updates the card only if its stage and ownership still permit it, preserves its verdict/history, and closes a Task or advances the whole ticket as appropriate. Tracker-update failure is reported separately from the local merge observation. Reconciliation does not launch an agent.

```sh
factory clean --dry-run --project <name-or-path>
factory clean --project <name-or-path> --json
```

Cleanup is offline and project-scoped. A candidate must have a `done` record with `mergedAt`, no recorded recovery/start reservation, and an existing local `<ticket>-<slug>` branch. Its tip must already be contained in a local/origin base ref or the last-fetched origin ticket-branch ref. This permits a pushed squash-merged branch but keeps unpushed commits. Cleanup never fetches, pushes or deletes remote branches.

A branch checked out in the project root or a foreign worktree is kept. Factory-owned worktrees under `.factory/worktrees/` must have no uncommitted or untracked changes. Before mutation, cleanup re-reads the run; it removes clean worktrees without force and deletes the branch only by compare-and-swap against the checked tip. Missing registered worktrees can be pruned. Kept and failed entries include reasons. `--dry-run` reports candidates without deleting anything; JSON contains `project`, `root`, `dryRun`, `removed`, `kept` and `failed`. A failed removal exits 1; safely kept work does not.

The tick runs the same cleanup after each completed scheduled pass. Run records, ownership receipts, evidence, logs, journals and telemetry remain untouched. This is not an arbitrary stale-worktree remover or a substitute for inspecting an ownership/cleanup hold.

# Frozen ticket input

The standard workflow collects complete structured child and immediate-parent bodies
and planning comments on the host before analysis or implementation. Failed required
reads hold only that ticket, without a new stopped record or needs-human label.
Readable configured instructions/templates are also required. Normal, read-only
analysis, repair and independent verifier prompts use frozen rendered task bytes;
the sandbox gets no tracker credentials. Host-owned source manifests and rendered
bytes are saved under `<state>/ticket-inputs/`, separate from agent-writable evidence.
See [ticket readiness](ticket-readiness.md#frozen-input-holds-and-evidence) for paths,
hashes, typed diagnostics and custom-workflow coverage.

Analysis and proof freshness include parent human-plan bytes. An edit requires fresh
analysis/verification; generated Factory comments do not invalidate their own proof.
Current source checks before verification/delivery never rewrite a running prompt
or an old proof. Existing claim, eligibility, base/tip, budget and cleanup gates remain.

# Recovery triage

Triage is off by default. Set `[recovery]` with `triage = true` in
[`.factory/factory.toml`](project-config.md#optional-recovery-triage) to enable it.
On a successful scheduled pass with a confirmed jam, Factory runs the selected
workflow's triage helper after local candidate screening, just before recovery
preparation would start. Disabled or omitted settings and a selected workflow
without a triage entrypoint skip this step. Complete workflow validation and
review still apply; Factory never borrows a helper from a different workflow.

The helper submits one bounded evidence bundle on stdin to the fixed Mid analysis
model with tools disabled. It reads the saved execution, frozen ticket context,
local Git data, logs and text evidence; it never fetches or changes the checkout,
saved work or evidence. Factory keeps one private result per ticket under
`<state>/recovery/triage/`. The stop key binds the execution and stop details, saved
branch tip, frozen ticket input, triage prompt and model. An unchanged stop reuses
advice or a cached failure. There is at most one new model call per unchanged stop
and at most one per project per scheduled pass. Changed input during the call
invalidates the reply. Unreadable or corrupt saved results are preserved.

Triage diagnoses the stop and advises whether a change to saved code can plausibly
fix it. The bundle identifies worktree status and uncommitted diffs, prior recovery
evidence and recovery logs as supplemental diagnostics. Missing or unreadable
supplemental artifacts alone do not warrant human review, and do not imply a
clean worktree, available budget or valid custody. Missing evidence needed for
diagnosis, contradictory evidence that prevents a sound diagnosis, or a genuine
human prerequisite still warrants escalation. The host alone decides eligibility
and rechecks it after triage; advice never bypasses preparation, admission or
independent verification.

| Result | What Factory does |
| --- | --- |
| `repair` | Recommends a source repair; the host continues to ordinary preparation and admission only if its checks allow it. |
| `human` | Prepares nothing and spends no attempt for this ticket. A fresh result ends the scan; a saved result lets the next stopped candidate in the jam be considered. |
| `released` | A human removed the label after delivery. Continues to ordinary preparation and admission. |
| `unavailable` | Logs the failure and continues to ordinary preparation if the project, jam and run are still eligible. |

Every non-repair recommendation adds the configured needs-human label and posts
one managed comment on the ticket for that stop. The comment explains the cause
and what needs a decision. A suggested gate change is not applied. Incomplete
delivery stays pending and can retry without another model call on a later
eligible pass. By default the needs-human label excludes the ticket from later
jam reports, so a pending comment may not retry while that label keeps the ticket
out of selection. After delivery, remove the label to let Factory try a repair
under the usual eligibility and jam-confirmation rules. Edit the ticket or add a
human comment to provide new input for triage; remove the label as well if it
excludes the ticket. The managed comment and label alone do not renew budgets.

The host uses saved scheduler Node/PATH, shared state and a dedicated process
group. The helper has a 16 KiB stdout limit and a deadline of the configured
analysis timeout plus 60 seconds. Malformed output, failure, timeout or
cancellation is unavailable; stopped scheduling still prevents preparation.
Factory confirms group cleanup before accepting output. If cleanup cannot be
confirmed, recovery holds the project and launches nothing, even on later passes
with triage off. Confirm the recorded process group is gone and reconcile the
retained managed entry before clearing `<state>/recovery/triage-<root-hash>.json`.

`factory recovery status` (including `--json`) shows the latest observation per
ticket. Factory also appends it to `.factory/logs/recover-<ticket>.log` and shows
an applicable human hold as `operator-required` with a next action on the
comment. Triage never charges, renews or resets a budget and never authorizes
admission, proof reuse, gate changes or delivery.

# Recovery execution-analysis preparation

A current Board assessment does not authorize recovery. After a confirmed jam,
read-only local candidate screening can skip proven ticket refusals. Once a target
passes screening and any [opt-in triage](#recovery-triage) lets it proceed, the host
runs the selected `recovery-analysis.mts` through `cli/src/recovery-prepare.mts`
and rechecks scheduling authorization. Nothing scans
past that target after analysis starts. Preparation is not a repair attempt and
never renews or charges a budget.

The selected helper reads current ticket, parent and human-note inputs, the open provider
catalogue and reliably read previously named providers, and fetches the recorded
origin base exactly. Its optional execution-manifest `recoveryAnalysisKey` hashes
complete included child/parent source bytes, base identity, provider descriptions, saved implementer
blockers, analysis prompt bytes, model/provider and schema. Missing keys are stale,
not lost history. Identical inputs reuse successful execution analysis; changed
inputs run the existing read-only analyst in an invocation-specific detached
workspace. Saved branches, dirty implementation worktrees, evidence, actual footprint
and implementer blockers are retained. Only clean invocation-owned analysis
workspaces are removed, without force; dirty or unconfirmed workspaces are reported.

Inputs are read again after analysis and live prerequisite checks. Unknown,
unlinked and human-only prerequisites hold recovery. Known dependencies can retain
their identities after closing; fresh dependency evidence still decides readiness.
Successful analysis is atomically published with a short per-ticket publication
lock and compare-and-swap against the original manifest bytes. A concurrent winner
is usable only for the same fresh key. Assessments and historical run verdicts are
never rewritten by preparation.

The helper emits one bounded version-1 JSON result, `ready`, `held` or `error`,
with typed codes and ticket/project scope. Only ready carries the exact project,
ticket, root, base, requirements hash, base SHA, analysis key and manifest digest.
The wrapper uses saved scheduler Node/PATH and shared state, with an AbortSignal
and its own process group. Total preparation time is the configured analysis timeout
plus 60 seconds; tracker/Git setup operations have at most 20 seconds each. Exit,
cancellation and timeout terminate only that owned group and require confirmed
cleanup before accepting a result. Unconfirmed ownership leaves a
`<state>/recovery/prepare-<root-hash>.json` stop record. Confirm the named group is
gone and any reported workspace has been inspected before removing that record;
it is never cleared by age or a budget reset.

Missing/unreviewed helpers, malformed output, changed inputs, analysis failure,
timeout and prerequisite holds consume zero attempts. The last preparation code,
scope and reason appear separately in recovery status and the ticket's recovery
log, without replacing attempt history. The follow-up projection also shows current
preparation holds as waiting or operator-required observations; active ownership,
project pause, exhausted budgets and authoritative merged completion keep priority. Direct launcher calls without preparation
refuse. Before admission commits its charge, it checks the target is still stopped,
the exact manifest digest/key and recorded base match, and the local origin-base
SHA still matches. These additional checks use file reads under admission and
publication locks, with no tracker or agent subprocess for the manifest checks.
The standard workflow also actively authenticates the complete saved original
[acceptance baseline](acceptance-contract.md#explicit-host-baseline-preparation-and-dispatch-admission)
against the immutable readiness image before charge and again during admission;
a malformed saved identity holds without spending an attempt. Static preparation
revoked during analyst I/O leaves a blocked ticket readiness observation, not a
usable analysis. External tracker edits can still race after preparation, so the existing requirements/prerequisite checks before
verification and delivery remain required. This is not an atomic remote-ticket
transaction or permission to bypass independent verification.

# Slice four: bounded repair attempts

One repair attempt on a jammed ticket (#60, continued and verified by #74): `cli/src/recovery-run.mts` on the host; `main.mts --recover`, `orchestrator/recovery.mts` (the attempt lifecycle, `runRecoveryAttempt`) and `orchestrator/recovery-sandbox.mts` (the attempt's own container and Git boundary) in the selected runtime; `orchestrator/prompt.recover.md` as the repair agent's prompt. The tick performs local settlement before each project's dispatch/pause gate and again after completed scheduled passes. Only jam confirmation after a successful pass launches an attempt for a confirmed jam's ticket ("Slice four: jam confirmation"). Factory mode uses the installed bundle; a project override needs a recorded review ("Slice four: reviewed recovery workflow"). The acceptance map against the original #60 requirements is [recovery-60-verification.md](recovery-60-verification.md).

- **Launch** (`launchRecovery(p, {root, tracker, ticket, preparation})`). Requires the validated execution preparation described above. The caller settles the project's previous attempt separately. Launch validation itself is read-only and holds while any attempt, recovery claim or pending charge remains unsettled. It checks shared capacity, claims, budget, stopped run state, identity and workflow review before considering a ticket refusal. Then the ticket's run record must pass `resumeTarget` with its ownership receipt (keyed by the project id from the checkout and the tracker kind, host and project in `.factory/factory.toml`; a branch only on origin is first fetched exactly, see "Slice four: resuming recorded work"; a pre-upgrade run's exact branch is adopted into a receipt, and missing identities are filled in from Git) and name a base branch, and the selected workflow must validate, and a project override must match its recorded review ("Slice four: reviewed recovery workflow"). The launcher picks the attempt's UUID and its exact container name, `factory-recovery-<uuid>`; `claimRecovery` then takes capacity, the ticket and the whole project with the attempt's charge in one admission record replacement ("Slice four: launch admission"), recording the attempt with that UUID, container name and its attempt-record path (and the UUID on the run record's `recovery.id`). A missing Factory worktree for the recorded branch is added with `git worktree add` (never a reset), after the receipt records the intent. The launcher writes the host-owned attempt record, `<state>/recovery/attempts/<uuid>.json` (phase `claimed`: ticket, branch, base, recorded tip, worktree, container, evidence and private-Git paths), and spawns saved Node with the selected private tsx and `main.mts --issue <t> --base <b> --recover <n> --attempt-record <file>` from the root, detached into its own process group (like a dispatched ticket run, so cancelling a dispatcher pass or `factory schedule off` never reaches it), with `SANDCASTLE_STATE_DIR` set and output appended to `.factory/logs/recover-<t>.log`, and hands the claim to the child's pid at once (`main.mts` adopts it and fences its board writes with the token). A spawn that fails ends the attempt `interrupted` and releases the claim once docker confirms the container absent. A refusal spawns nothing.
- **Typed launch results.** `started` has `admitted: true` and the actual attempt, pid, branch and log. `ticket-refused` has `admitted: false`, a stable code and an actionable reason from read-only validation. Local codes are `branch-missing`, `branch-invalid`, `base-missing`, `base-invalid`, `branches-ambiguous`, `branch-diverged`, `worktree-not-owned` and `evidence-mismatch`. `project-stopped` has `admitted: false` and a code/reason for shared uncertainty or any failure after preparation starts. Git/IO failures, unavailable identity, malformed shared stores, unknown receipt ownership, review failure, capacity and claim rejection are project stops, never inferred from message text. Remote-only branches may proceed to exact fetch, but any failure from intent writing, fetching, receipt adoption/reconciliation or later validation stops the scan even without a charge. `admitted-failed` has `admitted: true`, the actual charged attempt and its reason. Spawn, attempt-record and post-commit failures never refund the attempt. If a committed charge cannot be recovered safely, the stopping exception propagates.
- **Admission recheck.** Under the admission lock, the stored candidate must still be stopped before dead-process reconciliation, with the same recorded branch, base, evidence location, execution and ownership identity. The confirmed episode and activity generation, workspace tip/path and workflow review must still agree with validation. Atomic claim-plus-charge and `replayAdmitted` remain unchanged. Recovery run reads never reconcile records or skip malformed shared records.
- **The attempt** (`main.mts --recover`, `runRecoveryAttempt`). Before any Git or container side effect, the attempt record, the claimed run record and the arguments must name the same project, ticket, branch, base and attempt (number and UUID), the record must still be `claimed` (an attempt never runs twice), and the worktree must be inside `.factory/worktrees/`; `--no-push` is not allowed. The worktree's HEAD must still be the recorded tip (else `ownership-refused`). The input (HEAD, status, staged and unstaged diffs) is snapshotted into this attempt's evidence folder, `.factory/evidence/<ticket>/recovery/<uuid>/`, created fresh with `recovery-context.json`, `previous-run.json`, `previous-logs/`, `history/` (a read-only copy of the validated saved evidence directory, not sibling executions; legacy attempt records retain ticket-root history) and `input/`; earlier `verdict.md`, `blocked.json` and media are never removed. The record says `setup` before the container is created and gets the sandbox id once known.
- **The container** (`recovery-sandbox.mts`). Not Sandcastle's `createSandbox`, whose worktree manager prunes/removes worktrees, fast-forwards an existing branch and mounts the common Git directory writable. `docker run -d --name factory-recovery-<uuid> --label factory.recovery.attempt=<uuid>` with the configured image, uid:gid and `sandboxSetup`; the existing worktree at `/home/agent/workspace`; a read-only gitfile over its `.git` pointing at attempt-private Git metadata (a clone of only the ticket's branch with the worktree's index and staged blobs, no remote); this attempt's evidence folder writable with its snapshots mounted read-only; `.factory/sandbox` read-only. No Docker socket, common Git directory or other evidence; `.factory/.env` values reach the container by name through the docker client's environment, never on its arguments. Agents run the provider's print command with `docker exec`.
- **Repair, report, verification and delivery.** The repair agent (`AGENT.model`, whatever the ticket's model label) gets exactly 900000 ms (`REPAIR_DEADLINE_MS`), started immediately before it runs, after the container is ready and set up, and cleared as it settles; setup, the verifier and delivery keep their own limits. A run that resolves after the deadline or a cancellation fired still counts as `timed-out`/`interrupted`. The agent must write `recovery-report.json` (`cause`, `filesChanged`, `tests[{command,result}]`, `canProceed`, `remainingBlockers`, `requiresHostUpdate`) and `recovery-report.md`: missing, malformed, cannot proceed or blockers left is `unresolved`; `requiresHostUpdate` is `host-followup` (nothing applied, restarted or filed). The report can only stop delivery; the outcome and every host field are Factory's. Uncommitted changes left in the worktree (including pre-existing dirty input the agent did not commit; Factory never commits it) are `unresolved`; the tip must descend from the recorded tip and be beyond the base. A well-formed no-change report verifies the existing tip. Requirements, the ticket's state, the needs-human label and the claim are rechecked before verifying and again before delivering (changed: `unresolved`, not a stale-spec note). Then the shared `runVerifier` (handoff.mts) on the exact tip with this attempt's evidence folder; the container is removed by name and confirmed gone; the repaired tip is imported into the branch only by `git update-ref <branch> <new> <recorded>` (a moved branch is never overwritten; the commits stay in the private metadata); and `postAndDeliver` with `origin: {kind: "repaired", attempt}`. `delivered` is recorded only after delivery succeeds; a failed or ambiguous delivery is `failed` and never retried by the attempt.
- **Timeout, cancellation and cleanup.** At the deadline, or on SIGTERM/SIGINT, the agent's `docker exec` is killed and awaited, then the exact container is removed (`docker rm -f <name>`) and `docker container inspect <name>` must report it gone. No listing, label filter or mount match is used, so no other container is ever touched. Unconfirmed: the record stays `cleanup-pending` with its intended outcome and the process exits non-zero. Commits, the worktree's files, logs and evidence are always kept. SIGTERM exits 143.
- **Settle** (`settleRecovery`). First, any attempt the admission record admitted whose charge never reached the recovery record (a launcher that crashed between the two writes) is recorded, charged exactly once. While the attempt's recovery claim is owned by a live process (pid and start identity; since #64 an owner that exited but was never reaped, a zombie, is not live), the attempt is `running`. Once it is not, the exact recorded container is removed and confirmed gone; if docker cannot confirm it, or the attempt has no recorded container (pre-#74), the attempt stays `running`, its claim keeps the ticket, a capacity slot and the whole project, and no new attempt starts. Then the attempt record decides: `finished` gives its outcome; `cleanup-pending` gives its intended outcome now that the container is gone; any other phase is `interrupted` (crash reconciliation; the run record is left `stopped` with a note that the work is preserved; a death while `delivering` says the delivery outcome is unknown and is not replayed). Only then is the claim released (token-fenced); a crash between finishing the attempt and releasing it is finished by the next settle. Settling never touches branches, worktrees, commits or evidence, and the spent budget stays spent. Outcomes: `delivered`, `unresolved`, `failed`, `timed-out`, `interrupted`, `host-followup`, `ownership-refused` (`repaired`/`blocked` remain readable from older records).
- **Gaps closed by #75** (see the acceptance map): claims live in the admission record, not pid-based run records, and the run record's `hold` is gone; ownership receipts exist and a remote-only recorded branch is fetched; dependency and open-PR prerequisite holds are rechecked before verification and delivery.
- Tests: `orchestrator/recovery-runner.test.mts` (the real runner, adapter, verifier and delivery against a synthetic Git project with a fake docker daemon, script agents and a fake clock), `orchestrator/recovery-entrypoint.test.mts` (the real launcher spawning the real scaffolded `main.mts --recover` through to delivery and settle, with `gh`, `docker` and `@ai-hero/sandcastle` stubbed), `orchestrator/recovery.test.mts` (deadline, late resolution, exact-name cleanup, report and record validation) and `cli/test/recovery-run.test.mts` (launch, identity, crash and cleanup-pending settling). Not tested: real Docker, a real agent CLI or a real tracker.

# Slice four: jam confirmation

After normal dispatch, the scheduler decides whether a project is jammed (#61): `orchestrator/graph.mts` `findJam` (the rule), `orchestrator/dispatch.mts` (the report), `cli/src/jam-detect.mts` `afterPass` and `cli/src/commands/tick.mts` (counting and launching). It reuses the existing tick; there is no recovery timer.

- **The rule** (`findJam`). No jam while any of the project's runs is in flight, the pass launched work, a candidate still waits for analysis, or the shared cap has no free slot: normal work and shared capacity come first. Otherwise the jam is every ready, not excluded ticket whose run record is `stopped` (and whose PR is not open), plus every candidate held only by prerequisites that are themselves in the jam, to any depth (`decide` now names a held ticket's open prerequisites, `waitingOn`). A hold on a prerequisite outside the jam (outside the agent queue, with an open PR, or progressing) is respected and not counted. Explicit exclusion labels, excluded assignees and tickets waiting for a model label are never demand.
- **The report.** The tick gives every scheduled pass a pass id and its own file, `<state>/scheduler/jam/<pass id>.json` (`FACTORY_PASS_ID`, `FACTORY_JAM_REPORT`). A dispatcher pass that is not a dry run writes there, after the board update and before launching, `{version:1, pass, project, at, tickets, reasons | none, observed}`: the jammed tickets with why, or why there is none, and for each jammed or still-ready ticket with a stopped or done run its `unitHash` and labels minus `ready`, `needs-human` and the done stage. Manual passes are not asked for one. The tick removes the file after the pass, and removes any a dead tick left behind.
- **Counting** (`afterPass`). Only a pass that exited 0 and was not cancelled is handed on, after its result and timing are recorded. First `settleRecovery`: while the project's attempt runs, or its container is unconfirmed, the pass is not counted (the attempt holds the project). Then each reported ticket is observed (`observeTicket` with `deliveryMarker` of its run record, so a person's change or verified delivery renews a spent budget), and the pass is counted with `observePass` at the project's admission generation. The same jam on two consecutive completed passes, with no normal admission between them, is confirmed; a pass with no jam ends the episode. A missing report (a dispatcher copy older than #61) is not counted, quietly; one for another pass or project, or a malformed one, is logged and not counted.
- **Launching.** For a confirmed jam, scan its initially stopped candidates once in ascending numeric ticket order. Skip a ticket only when its own attempt budget is exhausted under the current rules. A dependency-held ticket has no work of its own; its stopped prerequisite is repaired. If the selected workflow is invalid or a project override lacks a current review (`recoveryCopyProblem`, #63), the jam is only recorded and logged. Before every candidate, recheck scheduling/cancellation, reread the run, recovery episode, activity generation and review. Read-only `inspectRecoveryCandidate` continues only after `ticket-refused`, logging the ticket, stable code and reason. A locally viable target gets [opt-in triage](#recovery-triage) before execution-analysis preparation. A saved human hold permits scanning the next target; a fresh one ends the scan. Scheduling authorization and the confirmed stop are rechecked after triage, and scheduling authorization is checked again before launch. A preparation hold or any later outcome ends the scan without trying another target. Stop on `project-stopped`, `admitted-failed`, the first `started` result or any exception. `launchRecovery` rechecks admission under the shared lock, so at most one candidate can be admitted per pass. All-local-refusal passes spend no budget. There is no refusal cache; a later eligible pass rechecks local facts. No labels, requirements, saved work, evidence or receipts are deleted to advance the scan. After it settles, the next pass with the same unchanged jam can start the ticket's second attempt; then the budget stops it until verified progress, a requirement change or a reset.
- Logged to the tick's output as `recovery <project>: …`. What it recorded is shown by `factory recovery status`, summarized in `factory status`, and the repair logs by `factory logs --recovery`; see "Slice four: recovery status and reset". Errors here are logged and never fail the pass or the tick.
- Tests: `orchestrator/graph.test.mts` (the rule), `orchestrator/jam-report.test.mts` (the real scaffolded dispatcher writing a report against a stubbed `gh`), `cli/test/jam-detect.test.mts` (confirmation, inactive copies, stopped scheduling, running attempts, generations, budgets) and `cli/test/scheduler.test.mts` (one report per pass, removed afterwards; failed and cancelled passes not counted).

# Persistent deferred recovery follow-through

`cli/src/recovery-followup.mts` runs local maintenance for each registered project while the tick lock is held, before its dispatch/pause gate. It calls the existing `settleRecovery` owner/exact-container checks and observes saved work. A paused project gets settlement, but no dispatch, analysis refresh or agent launch. Global scheduler off/unknown and cancellation still stop maintenance. Maintenance errors are logged and suppress recovery launch for that project this tick without changing normal pass outcomes.

Stopped tickets with saved branches remain outstanding when competing recovery ends. Later eligible successful passes reconsider them through fresh dispatcher reports, normal two-pass jam confirmation, reviewed workflow checks and admission. Maintenance and persisted observations never count as passes or authorize launch. Stale or unknown prerequisites still hold the normal handoff; only the dispatcher refresh path can obtain current analysis. Budgets are not renewed by another ticket finishing, a pause, restart or analysis refresh. Exhaustion requires verified progress, an attributable requirement change or an explicit operator reset.

The optional version-1 `followups` map is keyed by ticket id. Each entry has `state`, `reason`, `nextAction` and `changedAt`. Missing maps remain valid. Malformed snapshots fail closed, and unchanged observations preserve timestamps without repeated events. Updates use the recovery-state lock and atomic replacement. Another attempt finishing never removes outstanding saved work; authoritative merge records complete it, and actual removal of the relevant recorded work retires the entry. Read/write errors preserve previous observations and are reported.

Status reprojects current local facts rather than treating the snapshot as truth. Outstanding-work priority is uncertain ownership, active recovery, project pause/opt-out, exhausted budget, recorded host/delivery gate, then pending recheck. States are `operator-required`, `waiting`, `paused`, `pending`, and `complete`. A delivered recovery attempt means handoff finished, not that the ticket merged. An opened PR or delivery-waiting record remains outstanding through independent verification, CI, review and confirmed merge. Only a local authoritative merged record reports `complete`; prose, PR URLs and old verdicts never authorize completion or satisfy host prerequisites.

`factory recovery status` and its JSON `recovery.followups` show each reason and next action. Reading status never settles processes, probes containers, writes observations or launches work. No new command, configuration or Board UI is required. Factory-mode recovery needs no per-project review. Project-mode recovery requires a current review of the complete override.

# Slice four: recovery status and reset

Operator view and explicit reset (#62, `cli/src/commands/recovery.mts`).

- **`factory recovery status [--project <name|path>] [--json]`.** Read-only. Whether recovery is active in the project (`recoveryCopyProblem`: the reviewed workflow, #63), the current jam (its tickets, how many of the two passes have seen it, or when it was confirmed), the last preparation code/scope/reason, the latest triage observation per ticket, the running attempt and any recovery claim in the admission record, each ticket's budget (attempts left of two, and the last renewal: `progress`, `requirement-change` or `reset`), the last ten attempts newest first (outcome, start and finish, branch, reason, repair log and retained `recovery-report.md`, each marked `(missing)` if the file is gone), renewals and ended jams. `--json` prints `{version:1, project, recovery}`. A malformed recovery record (never overwritten) is shown as a problem and exits 1.
- **`factory recovery reset [--project <name|path>]`.** Under the admission lock, so it cannot interleave with a launch, it refuses (exit 1, nothing changed) while recovery is active: a running attempt or one whose container is not yet confirmed gone (the next globally enabled tick settles it locally, even while the project is paused), a recovery claim, or an admitted attempt whose charge is still pending. Otherwise `resetRecovery`: the jam episode ends (`reset`), so confirmation starts over on later completed passes, and every ticket's budget is renewed. It launches nothing; the normal scheduled passes re-evaluate the project. Ticket branches, worktrees, run records, logs, reports and evidence are untouched, and recovery history is kept. It is separate from `factory retry`, which clears one stopped run.
- Follow-up state, reason and next action appear in both status formats as described in [Persistent deferred recovery follow-through](#persistent-deferred-recovery-follow-through).
- **`factory status`** adds a `Recovery:` line after the project's schedule (active or inactive, and the jam), the running attempt, the last finished attempt and its outcome, and tickets with spent budget; `--json` adds `recovery` (the same summary as `recovery status --json`).
- **`factory logs [ticket] --recovery`** prints `.factory/logs/recover-<n>.log` (every attempt on the ticket appends to it), or the project's newest one without a ticket; `-f` follows as for run logs.
- Tests: `cli/test/recovery-command.test.mts`.

# Slice four: reviewed recovery workflow

The self-recovery workflow gate is in `cli/src/recovery-review.mts`.

- **Factory mode.** A validated installed bundle needs no per-project recovery review. Init does not copy or review workflow code.
- **Project mode.** Review the entire selected inventory, including prompts, helpers, package metadata and private dependencies. The authoritative inventory is `cli/src/runtime-assets.mts`. `factory recovery review [--project <name|path>]` lists a valid selected inventory without recording a review. After inspecting it, `factory recovery review --confirm [--project <name|path>]` records the review and launches nothing. Invalid or incomplete bundles cannot be confirmed.
- **Review record.** The host-owned version 2 record at `<state>/recovery/<key>.review.json` binds mode, canonical workflow root, content identity, file hashes and dependency hash. Changing the override, its location or dependencies invalidates review. Manifest regeneration is separate and does not itself review code. A review does not bypass admission, proof, cleanup or budget gates.
- Tests: `cli/test/recovery-command.test.mts` and `orchestrator/workflow.test.mts`.

# Slice four: scheduled recovery across restart and failure

The end-to-end proof of the scheduled recovery path (#64): `cli/test/recovery-schedule.test.mts`. Every tick is its own process (`cli/test/fixtures/tick-recovery.mts`, which is `factory tick` with synthetic execution preparation and the repair command swapped for a stand-in) against the stateful `systemctl` stub, so only Factory's files carry over between ticks. The dispatcher is a real `dispatch.sh` reporting a jam on a stopped ticket with a preserved branch, dirty worktree and evidence. Jam confirmation, `launchRecovery`, `settleRecovery`, `factory schedule off|on` and `factory recovery review|reset` are the real code; `docker` is a stub that accepts only exact-name `rm -f` and `container inspect`. In one sequence it shows:

- One completed pass only sees a jam. A tick killed mid-pass, after its dispatcher wrote a report, never counts that pass; the next tick clears its leftovers. The next completed pass confirms the jam and starts exactly one repair, detached in its own process group, which outlives the tick and owns its recovery claim.
- `factory schedule off` while a later tick's pass runs cancels that tick (exit 143) and pass only. The repair keeps running and keeps its claim; the cancelled pass is not handed to recovery; a tick while off launches nothing. Back on, passes are not counted while the repair runs.
- A repair that crashes while docker cannot confirm its exact container gone keeps the attempt `running` and the claim on the ticket, a slot and the project, tick after tick. Once docker confirms it gone, the attempt settles `interrupted` and the unchanged jam gets its second attempt.
- After the second attempt fails, repairs stop on the spent budget across later ticks, and the claim is released. `factory recovery reset` launches nothing; confirmation starts over on the next two completed passes, which start a third attempt.
- Throughout, the ticket's branch tip, uncommitted work and earlier evidence are unchanged, docker only ever named the attempts' own containers, and no `systemctl` or `docker` call was rejected.

Finding fixed: a repair process that crashed while its parent never reaps children (for example a container whose PID 1 does not reap) stayed a zombie, which `ownerState` read as a live owner, so the attempt never settled and held the project indefinitely. `processStart` (`board/admission.mts`) now treats a zombie as gone, on Linux from `/proc/<pid>/stat` and elsewhere from `ps -o stat=`. The host's settle step uses Factory's own admission code. Test: `cli/test/recovery-claim.test.mts`.

Not proven here: systemd's timer, real Docker, `main.mts --recover` itself (`orchestrator/recovery-entrypoint.test.mts` covers it), a real agent or tracker, or macOS launchd (the launcher and settle step are the same code there).

# Slice four: scheduler storage

Storage and opt-in contracts (`cli/src/schedule.mts`); `factory schedule` changes them and the tick reads them (see "Slice four: the Linux scheduler").

- **No global switch.** Factory stores no on/off flag. Scheduling is on when the service manager reports `factory-tick.timer` enabled and active; a `scheduler.json` left by earlier builds is ignored. A failed query is `unknown`, which blocks scheduled work like off does.
- **Launch configuration.** `~/.config/factory/schedule.json`, `{"version":1,"path":string,"node":string}`, written atomically (mode 0600) by `schedule on`. PATH only, and an absolute Node. Missing means nothing was saved (not that the timer is off); malformed or unsupported content is reported and never replaced. Members from earlier builds, such as `enabled`, are dropped.
- **Project switch.** The optional `schedule: {enabled, branch, since}` on a registry entry, written under the registry lock. Missing means off, so `project add` (and a re-add after `rm`) starts off. `setProjectSchedule(root, true)` requires a registered, present checkout with a branch checked out (no detached HEAD) and an `origin` remote that has that branch as of the last fetch (no network call), then saves the branch. `false` keeps the saved branch and stores nothing for a project never opted in. An entry with a malformed `schedule` makes the registry unsupported. `copyProblem(root)` is the second gate (`schedule on --project` and every tick): the selected complete workflow must validate and its `dispatch.sh` must be executable.
- **Why not.** `scheduleBlocker(scheduling, project, exists, branch)` returns null when a scheduled pass may run, else the first of: `scheduler is off (<reason>)`, `scheduler state unknown (<reason>)`, `project not opted in`, `project paused`, `checkout missing`, `checkout is on <x>, scheduled branch is <y>`. Scheduled work never switches branches.
- **Tick observations.** `<state>/scheduler/state.json` (`cli/src/schedule-state.mts`): `{version:1, nextRoot?, startedAt?, finishedAt?, durationMs?, pid?, currentRoot?, projects: {<root>: {attemptedAt, finishedAt?, durationMs?, pid?, result, reason?, exitCode?}}}`, `result` one of `running|ok|skipped|error|interrupted`. It records what ran and is never a switch. Only the tick that holds the lock writes it. A malformed file stops the tick and is left alone. `nextRoot` is the project that goes first next tick (see "Tick").
- **Timing history.** `<state>/scheduler/history.json` (`schedule-state.mts`): `{version:1, entries:[...]}`, oldest first, at most `HISTORY_LIMIT` (1000) entries, the oldest dropped on append. `{kind:"pass", tick?, root, name?, startedAt, finishedAt?, durationMs?, pid?, result: ok|error|interrupted, exitCode?, reason?}` is added when a pass ends (including a cancelled one, and one whose leftover group is unconfirmed), `tick` being its tick's `startedAt`. `{kind:"tick", startedAt, finishedAt?, durationMs?, pid?, result: done|failed|interrupted|off|unknown, reason?}` is added when a tick that took the lock ends (`off`/`unknown` when the manager stopped it mid-tick). Durations are monotonic. A tick or pass that died, or was killed by `cancelTick`, is added as `interrupted` by `markInterrupted` (the next tick or the cancellation) without an invented finish or duration, and only once. Skipped projects and ticks that never took the lock are not history. Appends are best effort: a malformed file is logged (`timing history not recorded: …`), left alone and not appended to, and never stops a tick or cancellation. It is observation only; nothing reads it as a switch or timeout. Shown by `factory status` and `schedule status` (see "Scheduler health").
- `factory project ls` shows `[scheduled: <branch>]` or `[schedule paused]`; `--json` rows carry `schedule` when set.

Tests: `cli/test/schedule.test.mts`.

# Slice four: launch admission

The cap from each project's `dispatch.max_concurrent` configuration is counted from the shared board. A dispatched `main.mts` writes its first record only after its tracker calls and fetch, so without more a pass that followed closely (the next project in a scheduled tick) could miss the runs just launched and overfill the cap, or launch the same ticket twice.

- **Reservation.** As it spawns each run, `dispatch.mts` calls `reserveRun()` (`board/board.mts`): the record gets stage `setup`, note `starting`, `starting: true` and the child's pid. It counts against the cap and holds the ticket and its files like any run in flight.
- **Hand-over.** `main.mts`'s first write clears `starting` and takes over the record with its own pid; from then on a dead process means a stopped run, as before. Since #75 it first adopts the launch claim the record carries (`adoptClaim`), refusing to start if that claim was superseded.
- **Unstarted launch.** If the reserved pid exits while `starting` is still set (the run failed before it began), `readRuns()` deletes the record and `factory status` skips it, so the next pass retries the ticket as it did before reservations.
- **Admission record** (#75, `board/admission.mts`, shipped with `board.mts` in the complete selected runtime). `<state>/admission/state.json` (folder 0700, file 0600, version 3; validated v1/v2 migrate on commit only; temp file, fsync, rename, folder fsync) holds every claim by run key (`{token, project, iid, kind: normal|recovery|delivery|rerun, owner: {pid, start}, at, attempt?, rerun?}`), each project's activity `generations`, and per project the recovery attempts `admitted` and any `pending` charge. All changes serialize across projects through a SQLite writer transaction on the permanent `<state>/admission/mutex.sqlite` in the private state directory. The OS releases its locks on process death. Only the transaction holder may inspect, reclaim or remove `admission/lock`, the PID/start/token marker. A dead marker is reclaimed without moving another holder's marker; a live, unreadable or changed marker holds. This requires Node's `node:sqlite` and a trusted local filesystem with SQLite locking. Never unlink, replace or restore the mutex file while any writer could run. Quiesce all Factory processes and upgrade every writer before using this protocol; mixed-version writers or multiple hosts on a shared filesystem are not supported. A busy timeout is a refusal, not a lease expiration. No lock takeover deletes or repairs project records. A corrupt or unknown-version record fails closed: nothing is admitted, and it is never overwritten. Read-only decode never migrates/overwrites its JSON; retry removal takes the shared mutex.
- **Atomic claim** (#57, through the admission record since #75). Before spawning, `dispatch.mts` claims each launch with `claimRun()` (`board/board.mts`). Under the admission lock it counts live claims and in-flight run records across every project, refuses when the cap is already reached, the ticket already has a claim or a run in flight, or a recovery claim holds the project, then commits a `normal` claim (owned by the pass's pid; the project's generation goes up by one) and only then writes the reservation, carrying the token as `claim`. `reserveRun` hands the claim to the spawned child, `main.mts` adopts it, and a launch that fails to spawn releases it (`removeRun`). A normal claim ends when its run reaches a terminal or parked stage, or when its owner is gone. A refused claim launches nothing: no capacity ends the pass's launches, an owned ticket is skipped. Custom workflow behavior remains the project owner's responsibility.
- **Token fencing** (#75). A process that holds a claim (`adoptClaim`, `holdClaim`) writes its record only while the record still carries its token, so a stale heartbeat or exit handler never overwrites a newer claim's record, and it releases only its own token.
- **Activity generation** (#75). Every normal admission advances its project's generation (`generationOf`). The jam confirmation (#61) passes it to `observePass`, so a normal launch between two passes breaks a pending confirmation, and `claimRecovery` refuses a jam confirmed at an older generation.
- **Recovery claim** (#57, admission record since #75, `cli/src/recovery-claim.mts`). `claimRecovery` takes, under the same lock, a slot under the cap (default 3), the affected ticket and its whole project (refused while any other run of the project is in flight): first it replays any pending charge of the project, then after the shared checks and `attemptProblem` it commits the `recovery` claim (with the attempt UUID) and the charge (`admitted` + 1, a `pending` entry) in one replacement, then applies the charge with `beginAttempt` (idempotent by UUID) and clears `pending`, then writes the ticket's record. A crash between the replacement and `beginAttempt` is replayed by the next claim or settle without charging twice or refunding. A refusal changes neither the board, the admission record nor the recovery record. The record becomes a reservation with `recovery: {attempt, id, from: {stage, note, stageSince}}`, keeping its branch and evidence, and without `starting`. A recovery claim holds the ticket, a capacity slot and the whole project whatever its record's stage or process, and is released only by `settleRecovery` after the attempt's exact container is confirmed gone. Only the tick's jam confirmation (#61) launches a repair.
- Manual starts through `factory run` acquire managed preflight ownership and normal admission; they honor supervisor exclusion and shared capacity rather than bypassing it. See [shared admission compatibility](#shared-admission-compatibility-and-supervisor-exclusion).

Tests: `board/board.test.mts` ("a launched run counts as active before its child writes", "claims are atomic") and `cli/test/recovery-claim.test.mts` (claim plus charge with a crash in between, cross-process races, token fencing, the activity generation, lock takeover and fail-closed records).

# Slice four: the Linux scheduler

`cli/src/commands/schedule.mts`, `cli/src/commands/tick.mts`, `cli/src/tick-lock.mts`, `cli/src/tick-cancel.mts`, `cli/src/platform/scheduler.mts`, `cli/src/platform/scheduler-systemd.mts`, `cli/templates/factory-tick.{service,timer}`.

- **Backend.** `ScheduleBackend` (`platform/scheduler.mts`) has `install(spec, record)` (writes the units, starts nothing), `enable()`, `disable()`, `status()` and `remove(entry)`. `status()` returns `{timer: active|inactive|missing, enabled, tick: active|inactive|missing, lastTick?}`. The timer's enablement (`UnitFileState`) and activity are read apart from the tick service's activity. A failed or unparseable `systemctl` call throws, and callers show `unknown`. Each backend also names the `files` it writes and a `logHint`. macOS has its own backend (next section); other platforms refuse. The commands issued are `show`, `daemon-reload`, `enable --now` and `disable --now` on `factory-tick.timer`, `stop` on `factory-tick.service`, and per-unit `stop` and `disable` in `remove`.
- **`factory schedule on`** requires the manifest (`factory install`), refuses tick unit files it does not own, saves PATH and Node to `schedule.json`, writes `factory-tick.service` then `factory-tick.timer` (each recorded in the manifest as soon as it is written), daemon-reloads, and runs `enable --now factory-tick.timer`. The service is `Type=oneshot` running `node <app>/cli/bin/factory.mts tick`, with the saved PATH, `FACTORY_HOME`, `SANDCASTLE_STATE_DIR`, journal output, `KillMode=process` (systemd signals only the tick itself), `TimeoutStartSec=infinity` (no dispatcher timeout) and `TimeoutStopSec=2min` (room for cancellation). The timer is `OnActiveSec=1min` and `OnUnitInactiveSec=5min` with `Persistent=false`, so missed ticks are not replayed. If install or enable fails, the ledger stays and the error carries the state systemd reports now. Repeating `on` retries, and also rewrites the units and refreshes PATH and Node.
- **`factory schedule off`** is `stopScheduling`: `disable --now factory-tick.timer`, then `stop factory-tick.service` (which waits), then `cancelTick` confirms the recorded tick and pass group are gone. A failure at any step stops there with the files kept, and running `off` again retries.
- **Cancellation** (`tick-cancel.mts`). The tick lock file (`<state>/scheduler/tick.lock`, JSON) records the tick's pid and kernel start time and, once spawned, the pass's pid and start time. The pass is spawned with `detached: true`, so it leads a new process group whose id is its pid. Everything non-detached below it (shell, `npx`, ticket analysis) is in that group. Ticket runs that `dispatch.mts` launches are detached into their own groups. Factory signals only the recorded tick pid and `-<pass pid>`, after checking they are still those processes by start time, and never group 1 or its own. `cancelTick` sends the tick SIGTERM and waits `grace + confirm + 2s`, since the tick cancels its own pass. Then it sends SIGKILL to the tick. If the pass group is still alive it sends SIGTERM to the group, waits 30 s (`DEFAULT_GRACE_MS`), sends SIGKILL to the group, and waits 5 s (`CONFIRM_MS`) for it to vanish. Zombies do not count as alive. The deadline applies to cancellation only: nothing times out a pass that is running normally. If a pass leader exits while non-detached members of its group are still alive (a backgrounded job, or a child orphaned when the dispatcher died mid-analysis), the tick keeps ownership recorded until it has terminated that group the same way (SIGTERM, grace, SIGKILL, that group only), logs it, and records the reason on the project (`left processes running in its process group, terminated`). That is cleanup after the pass ended, not a pass timeout, and it keeps ownership from being dropped while an owned process lives; if the group cannot be confirmed gone the lock stays and no pass starts over it. `off`, uninstall and reinstall report what they observed: the tick the manager said was running (even when its stop already cancelled it and left no lock), the project whose pass became `interrupted`, a pass that had already finished on its own (named as finished, never as cancelled), or that the manager could not be read. When a leftover group cannot be confirmed gone, state.json keeps what the leader did (`ok` or `error` by its exit code, with exit code, finish time and duration) and a reason naming the live group; `interrupted` is kept for cancellations that were requested. Unconfirmed cancellation throws and keeps the lock. A lock whose tick is dead but whose pass group lives is never reclaimed, so no second pass starts over it, and the next `off` cancels it. The tick's own SIGTERM/SIGINT handler does the group part (`terminateGroup`), records the pass `interrupted`, starts no later project and exits 143.
- **`factory schedule on|off --project <name|path>`** takes a registered name, a path in the checkout, or the recorded root of a deleted checkout. It sets the project switch and never touches the timer. `on` refuses a project that fails its branch or selected-runtime validation and does not repair the runtime. Without `--project` the command is global, even inside a checkout. `--json` is for `status` only. A positional project is rejected.
- **Tick** (`factory tick`, internal, no flags). It asks the manager (`on` means timer enabled and active) before the lock, after it and before each project. Off ends it with exit 0, and unknown (query failed) with exit 1. A live holder, or a dead holder's live pass group, makes it log and exit 0. Missing or malformed launch configuration, registry or state stops it with an error. It visits the whole registry in order, rotated to start at the first opted-in, unpaused project at or after `nextRoot` (the top when `nextRoot` is unset or unregistered); before any pass it saves `nextRoot` as the next opted-in, unpaused project after that one, so the turn advances even when the tick fails, is cancelled or dies, and projects not opted in take no turn. It then, for each project that `scheduleBlocker` and `copyProblem` clear, runs `dispatch.sh` with no `--max` override, so the cap comes from the project's `dispatch.max_concurrent` setting, counted across the shared board. It runs from the root through `runDispatchSh` (options `group`, `env`, `onSpawn`) with `FACTORY_SCHEDULED=1`, the saved PATH and `SANDCASTLE_STATE_DIR` set to Factory's state folder whatever the caller set. A project never opted in (no `schedule` entry) instead gets a read-only refresh (#94): `runRefreshOnly` spawns the saved Node on the selected runtime's `dispatch.mts --refresh-only --base <current branch>` from the root, as the leader of its own process group, with the saved PATH and `SANDCASTLE_STATE_DIR` and without `FACTORY_SCHEDULED` or the jam report. It is recorded and cancelled like a pass, takes no turn, adds no pass history, gets no jam confirmation, and ends as `skipped` (or `interrupted`) with `project not opted in; read-only refresh <ok|failed: exit N|cancelled>`; it is reported in the result's `refreshed` and never fails the tick. A detached HEAD or an invalid selected runtime skips it. Other projects, paused ones included, log `skip <name>: <reason>` after local recovery maintenance. Maintenance never refreshes or launches work and contributes no pass history or jam confirmation. Stdin is inherited. State is saved before spawn (`running`), at spawn (pid) and after (`ok` or `error`, exit code, UTC finish, monotonic duration). A dead tick's `running` entries become `interrupted` without a finish time. Each pass's end and the tick's end are also appended to the timing history (see "Slice four: scheduler storage"). Exit codes: 0 done, 1 a pass failed, 143 cancelled. The current dispatcher ignores `FACTORY_SCHEDULED=1`; Factory passes it as the ticket specifies.
<!-- #153: scheduled continuation uses the existing version-1 status JSON as live, read-only authority. -->
- **Existing PR continuation (#153).** The tick exports its absolute CLI entrypoint and saved Node as `FACTORY_CLI_ENTRYPOINT`/`FACTORY_SCHEDULER_NODE` only to scheduled children. A normal non-dry pass observes up to ten host-recorded `ci-waiting` checkpoints once each, oldest first. Exact proof, current requirements/eligibility, workflow/settings and local/remote heads must match; no agents or repair charges. Each observer has a 30-second deadline and 10-second subprocess bounds. Before observation and before merge it runs that exact Node/CLI's `schedule status --project <canonical-root> --json`, requiring version 1, global service enabled/timer active, exactly the registered project enabled on the recorded base and blocker null. Unknown/off/paused/cancelled/base-switched authorization refuses merge, without PATH fallback. Tracker transport ambiguity stays retryable on the same PR; identity/CI/policy failures require an operator. No historical adoption, creates, pushes, reruns or repeated waiting comments. Delivery claims count against shared capacity and advance activity generation without changing execution identity or renewing repair budget; only confirmed merged checkpoints count as progress. Manual/dry-run/refresh-only dispatch does no open-PR continuation. The operator must maintain compatible CLI and runtime code.
- **`factory schedule status [--project] [--json]`** prints the manager's state (enabled, timer activity, tick activity; `unknown` when the query fails), the last trigger, the last tick and tick timings, health problems, enabled legacy dispatcher timers, and each project's switch, `scheduleBlocker` reason or `ready`, last pass result and pass timings. `--json` adds `scheduler.lastTick`, `scheduler.ticks`, `scheduler.problems` and `projects[].timings`.
- **Scheduler health** (`cli/src/scheduler-health.mts`, #37), shared by `factory status` and `schedule status`. Read-only: one manager query plus state.json, history.json and schedule.json. `schedulingFrom` gives on/off/unknown by the tick's own rule; the phase is `running` (a tick is active), `waiting` (on, no tick), `off` or `unknown`. Problems: the manager can't be read (scheduled work is blocked), the job is enabled but not running, or running but disabled, a malformed state, history or launch configuration file (reported, left alone, never an error), no launch configuration while the job is installed, and an overdue tick (on, no tick running, nothing started or finished for two 5-minute intervals). Timing summaries are `{count, timed, lastMs?, medianMs?, p90Ms?, maxMs?, results}` over the history's entries (percentiles by nearest rank; interrupted entries have no duration and are only counted). `factory status --json` adds `scheduler: {state, reason?, phase, enabled, timer, tick, loaded?, lastTick, ticks, problems, legacyTimers, logHint}` and `schedule: {switch: on|paused|off, branch?, blocker, last, timings, recent}` (the project's five newest passes, newest first). Tests: `cli/test/status.test.mts`, and the status test in `cli/test/scheduler.test.mts`.
- **`factory doctor`** checks the manager once the units are in the ledger. Enabled and active passes, enabled but stopped fails, running but disabled warns, an unreadable manager fails, and off is information. It warns about enabled legacy `sandcastle-dispatch` timers (`~/.config/systemd/user/timers.target.wants/`). Doctor disables nothing.
- **`factory uninstall`** stops scheduling first, then removes ledgered entries in reverse, routing scheduler units to the schedule backend and the rest to the board adapter. `--dry-run` makes no manager call and sends no signal. **`factory install`** over a ledger with scheduler units stops scheduling first, rewrites the owned units from the saved configuration and leaves the timer disabled.

Trusted, not tested: systemd's timer firing and rearming, journald, and its delivery of signals under `KillMode=process`. Tests: `cli/test/schedule-linux.test.mts` (real CLI and production adapter against `cli/test/stubs/systemctl`, synthetic process trees) and `cli/test/scheduler.test.mts` (in-memory `FakeSchedule`); see `TESTING.md`.

# Slice four: the macOS scheduler

`cli/src/platform/scheduler-launchd.mts`, `cli/src/commands/supervise.mts`, `cli/templates/com.factory.tick.plist`. Everything else (`factory schedule`, the tick, the lock, cancellation, the state file, install, uninstall, doctor) is shared with Linux.

- **One launch agent.** `~/Library/LaunchAgents/com.factory.tick.plist` runs `node <app>/cli/bin/factory.mts supervise` with the saved PATH, `FACTORY_HOME` and `SANDCASTLE_STATE_DIR`, `RunAtLoad`, `KeepAlive` `{SuccessfulExit: false}` (restart after a crash only), `AbandonProcessGroup` (launchd signals only the supervisor; passes and ticket runs are in their own groups anyway), `ExitTimeOut` 120 s (room for cancellation), `ProcessType` Background, and output to `<state>/scheduler/tick.log`. No `StartInterval` and no timeout.
- **The supervisor** (`factory supervise`, internal, no flags) runs the ticks in its own process: it waits one minute after it starts, runs a tick, then waits five minutes after that tick finished, and so on, so ticks never overlap and missed ones are not replayed. A tick that fails or throws is logged and the cadence continues. It keeps no on/off state, file or restart marker: each tick asks launchd itself, exactly as on Linux. On SIGTERM or SIGINT a wait ends at once and no tick starts; a running tick cancels its pass group (`terminateGroup`), starts no later project and records the pass `interrupted`; then the supervisor exits 0, so KeepAlive does not restart it.
- **Backend** (`LaunchdSchedule`). launchd is the authority, read as three separate observations: enablement (`launchctl print-disabled gui/<uid>`; `disabled`/`enabled`, or `true`/`false` on older macOS), loaded (`launchctl print gui/<uid>/com.factory.tick` succeeds; exit 113 means not loaded) and running (`state = running`). The domain is checked first (`launchctl print gui/<uid>`), so an unreachable launchd is `unknown`, never "not loaded", and output that does not parse throws. `status()` maps them to `{timer: active (running) | inactive | missing (no plist, not loaded), enabled, loaded, tick}`, with `tick` active while a live tick holds the tick lock. Scheduling is on when the agent is enabled and running.
- **`schedule on`** saves PATH and Node, then `install`: `launchctl disable` first when the agent is not loaded (so a plist on disk never loads by itself at the next login), then writes and ledgers the plist (`{kind: launchd, label: com.factory.tick}`). Then `enable`: `launchctl enable`, then `bootstrap gui/<uid> <plist>` when not loaded or `kickstart` when loaded but not running. A running supervisor is left alone, so repeating `on` never cancels a tick; the PATH passes get is read from `schedule.json` at every tick, but a new Node takes effect only after `off` and `on`. A failed step keeps the ledger and reports what launchd says now.
- **`schedule off`** (`stopScheduling`): `launchctl disable` before anything is signalled, then `launchctl bootout`, which SIGTERMs the supervisor and waits for it, then `cancelTick` confirms the tick and pass group are gone, exactly as on Linux. A disabled label is also what any tick still starting sees, so it starts no pass. A failed disable signals nothing; a failed bootout or unconfirmed cancellation fails `off` and keeps every file.
- **Uninstall and reinstall** stop scheduling the same way first. `remove` boots out a still-loaded agent and deletes only the plist; the label stays disabled. Reinstall rewrites the plist and leaves the label disabled and unloaded.
- **Next tick for the Board** (#121). The supervisor saves `<state>/scheduler/next-tick.json` (`cli/src/next-tick.mts`, `{version:1, pid, startTicks, at}`) before each wait and removes it when the wait ends and when it stops; `LaunchdSchedule.timers()` reads it only while that process is still running. It is a display hint that nothing schedules from. On Linux `SystemdSchedule.timers()` reads `systemctl --user list-timers --all --output=json --no-pager factory-tick*.timer`. Both back the Board's `GET /api/timers`.
- **Status** shows `Supervisor (launchd com.factory.tick): enabled|disabled, loaded|not loaded, running|not running; …`, with `loaded` also in `--json`, and the log hint `tail -f <state>/scheduler/tick.log`.

Trusted, not tested: launchd loading agents at login, honouring `KeepAlive`, `ExitTimeOut` and `AbandonProcessGroup`, and writing the log file. Tests: `cli/test/schedule-macos.test.mts` runs the production adapter, the generated plist and a real supervisor process (`cli/test/fixtures/supervisor.mts`, the same code with a short first delay) against `cli/test/stubs/launchctl`, which models enablement, loaded and running separately and, for `bootout`, sends the registered job process SIGTERM and waits, as launchd documents. No real macOS trial is required.

---

# Slice three spec

Status: implemented. This section documents current commands, not a pending implementation plan.

Run and watch one project's work through the selected complete runtime. Commands run with the checkout as their working directory, not the runtime directory.

## Project and run lookup

`cli/src/runs.mts`, shared by every command below.

- **Project.** `--project <name>` accepts a registered name or a path inside a registered checkout; duplicate names require a path. Without it, use the registered checkout containing the current directory. Linked worktrees can resolve through their registered Git common directory, unless ambiguous. The checkout needs valid `.factory/factory.toml`; its tracker project identifies run records.
- **Run records** come from `SANDCASTLE_STATE_DIR` when set, else `~/.local/state/factory` (as `factory-dispatch.sh` does). A run whose process is gone without finishing reads as `stopped`, without its record being rewritten.
- **Run log:** legacy dispatch retains `.factory/logs/run-<ticket>.log`. New batch dispatch writes `.factory/logs/run-<ticket>-<execution-uuid>.log`; it never appends successor output to predecessor/legacy logs.

## `factory dispatch [--dry-run] [--max N] [--whole-issues] [--project <name>]`

Runs the selected runtime's `dispatch.sh` from the project root with those flags. `--max` must be a positive safe integer. It sets `SANDCASTLE_STATE_DIR`, streams output and returns the child exit code.

## `factory run <ticket> [--project <name>]`

Runs the selected `dispatch.sh --issue <ticket>` from the project root. The Factory workflow runs the ticket in the foreground and writes terminal output and the run log. The exit code is the run's. `factory run` accepts neither `--dry-run` nor `--max`.

## `factory retry <ticket> [--project <name>]`

Deletes only a **non-batch** ticket's run record under shared admission with an exact current-raw comparison, only when its stage is `stopped` (including a run whose process is gone). `done`, live, `queued` and `waiting` runs and a ticket without a record are refused with the reason. It never deletes branches, logs or evidence; it warns, with the command to delete it, when a `<ticket>-*` branch exists locally or on origin (as last fetched), since the dispatcher skips such a ticket. Since #75 it also refuses a stopped card that an admission claim protects: any recovery claim (held until the attempt's container is confirmed gone), a launch claim whose owner may still run, or an admission record it cannot read (unknown). It keeps the ticket's ownership receipt. Batch-owned rows and durable rerun reservations always refuse, with explicit batch resume/preserving-submit guidance; do not delete their JSON by hand.

## `factory status [--json] [--project <name>]`

Prints the board service's state (`active`, `inactive`, `missing`, or `unknown (<reason>)` when the service manager can't be asked) and URL, then each of the project's run records, oldest first, with stage, time in that stage, title, branch, verdict, PR and note; a dead process reads as `stopped`. `--json` prints `{version:1, project:{name,root,tracker}, board:{service,url}, runs:[...]}`, the runs being the records plus their `key`. Since slice four (#37) it also shows scheduler health and this project's schedule and pass timings, between the board line and the runs, and `--json` adds `scheduler` and `schedule`; see "Scheduler health" under "Slice four: the Linux scheduler". Since #62 it also summarizes self-recovery and `--json` adds `recovery`; see "Slice four: recovery status and reset". The service and schedule backends are passed in, so tests use the fake ones.

Readiness appears once above the runs, including projects with no runs. Project checks and ticket-input, ticket-workspace and sandbox observations are separate; a ticket hold is not a failure of every selected ticket. Each observation shows scope/phase, checked time, identity, operation, quoted path, safe errno, next actor/action and automatic recheck policy. Like Board, status and ticket show use `readStoredReadiness` for the registered root. Identity is the recorded observation identity, not a claim that current configuration/runtime still matches. Stale observations retain their historical facts but show current readiness as unknown. Missing, pending, invalid or unreadable reports show unknown with cause-known limits. Status never publishes or starts probes. JSON adds `readiness: ReadinessRead` to version 1 without changing existing fields. There is no prose on JSON stdout. A successfully displayed blocked or unknown report exits 0; bad arguments or project selection exit 1.

`factory ticket show <ticket> [--project <name|path>] [--json]` adds current project `readiness`, explicitly attributed `ticketReadiness`, `input` and `executionReadiness` to its version-1 JSON. It works without a run or journal so a project hold remains visible. A colliding foreign run is still refused. Only checks with an explicit matching `ticket` are associated with this ticket; paths, IDs and owner names are never used to infer attribution. Historical execution stage/note stays separate from current project readiness. Standard workflow `input.state:"frozen"` projects the saved execution/attempt's bounded host-owned source manifest, with coverage, content/rendered hashes and source references. It does not establish current tracker freshness. Missing or invalid input evidence and missing execution-specific producers are explicit unknowns, with empty coverage/references and a null hash, not a reason to collect tracker content. Neither command follows arbitrary links, reads log bodies or environment values, imports executable override modules or starts agents/containers. Existing service-manager status queries remain read-only.

### Readiness diagnosis

Start passively, then opt into write probes only when appropriate. These commands use a synthetic registered project named `project with spaces`; substitute your registered name or checkout path. `ticket show` is passive too, even without a run.

<!-- readiness-command-fixture -->
```sh
factory doctor --project "project with spaces" --json
factory status --project "project with spaces" --json
factory ticket show 7 --project "project with spaces" --json
factory doctor --project "project with spaces" --probe-filesystem --json
```

Names, paths inside registered checkouts and the current registered checkout are supported selectors. Quote spaces. A linked worktree uses its own versioned settings/workflow; ambiguous registration requires an explicit registered name. An unregistered path is not an invitation to register or initialize it automatically.

| Command/result | Exit | Interpretation |
| --- | --- | --- |
| Passive project doctor, required writes unproven but no blocked read | 0 | Write capability is untested, not ready. |
| Active project doctor, all required checks ready | 0 | Observed host access only; no report publication or launch. |
| Active doctor blocked/required unknown, timeout or collection failure | 1 | Inspect the reported operation; no repair was attempted. |
| Status or ticket show successfully displays blocked/unknown readiness | 0 | Diagnostic display succeeded; this is not launch eligibility. |
| Bad arguments, unknown/ambiguous project | 1 | Selection/argument error, not a filesystem diagnosis. |

These JSON subsets are fixture-checked, not complete responses. Immediately after creating an isolated project/runtime with no saved launch report, passive doctor includes:

<!-- readiness-passive-json -->
```json
{
  "version": 1,
  "readiness": { "state": "current", "report": { "phase": "passive", "status": "unknown" } },
  "saved": { "state": "missing" },
  "writeCapability": "untested"
}
```

Here `current` identifies the newly made passive observation, while `unknown` says required write access is unproven. A successful explicit probe instead includes:

<!-- readiness-active-json -->
```json
{
  "version": 1,
  "readiness": { "state": "current", "report": { "phase": "active", "status": "ready" } },
  "saved": { "state": "missing" },
  "writeCapability": "ready"
}
```

It still leaves status's stored report missing. For ticket 7 with no run, journal or attributed input report, `ticket show` includes:

<!-- readiness-ticket-json -->
```json
{
  "version": 1,
  "readiness": { "state": "missing" },
  "input": { "state": "unknown", "coverage": [], "contentHash": null, "references": [] },
  "executionReadiness": { "state": "unknown" }
}
```

Do not test JSON truthiness or exit 0 as a launch gate. Consumers must interpret report/check scope, state, required status and freshness. `status.readiness.report.status` can be blocked by a ticket check even when project-scope checks are ready. Human status separates these scopes. See the [safe next-action examples](ticket-readiness.md#safe-next-actions-by-example) for missing parent context, denied evidence access, unavailable reports, branch collisions and container-only failures.

Project selection follows the existing registered name/path rules. Explicit project mode checks only the project filesystem, not installation services or Board HTTP. With no flags, doctor retains its installation checks and adds passive filesystem observation when run inside a registered checkout. `--json` or `--probe-filesystem` without a selector uses the current registered checkout.

Passive doctor never creates directories or files. Required write ability is `untested` unless a current matching active observation contains successful write cycles for every intended writable location. A saved observation is not authorization. Passive unknown write ability alone exits 0, while an observed required failure exits 1.

`--probe-filesystem` explicitly permits exclusive create/write/rename/remove checks using private disposable files. It may create missing ordinary Factory state, logs, evidence and worktree-parent directories. It never repairs permissions, deletes branches/worktrees, runs setup commands, reads credentials or provisions a sandbox. Active blocked/unknown, timeout or failed collection exits 1 and reports a safe operation-specific inspection action. Success exits 0. Doctor does not publish even active observations over the launch report. JSON is a single `{version:1, project, readiness, saved, writeCapability, coverage}` object, or a safe unknown `readiness` on collection failure. Unknown project selection is an argument error on stderr.

The host observation does not establish sandbox-user access, especially inside opaque custom workflows. Reports cannot replace image/browser gates, admission, independent verification, exact-SHA delivery or recovery accounting. See [ticket readiness](ticket-readiness.md#cli-observation-examples) for examples and local test coverage.

## `factory logs [ticket] [-f] [--recovery] [--batch <id>] [--project <name>]`

With a ticket, selects the current execution's log; without one, selects the project's most recently written legacy or execution-scoped run log. New batch summaries are in `run-<ticket>-<execution-uuid>.log`: claim, stage transitions, gate status with review verdicts, and final outcome/reason code. `--batch <id>` requires a ticket and reads that batch's validated archived raw snapshot (or its exact still-current row), not a different execution. Archived log bytes are checked against their retained attributed hash before output. Missing/corrupt snapshot, provenance or retained log is a hold. An absent scoped log is an error: there is **no fallback** to the predecessor or legacy log. Old `run-<ticket>.log` remains byte-for-byte untouched and is labelled legacy ticket-scoped attribution, not invented per-execution history. `-f` stays attached to the chosen file even if the current-ticket projection changes. `--batch` cannot be combined with `--recovery`. Note text, including any provider tails carried in stop reasons, passes through the batch redaction used for provider evidence; the log never contains credentials or unredacted provider output. With `--recovery` (#62) the repair log, `recover-<n>.log`, instead. `-f` polls for appended output (starting over if the file is truncated) until interrupted.

## Out of scope

`logs` does not read journalctl. Run and dispatch target one project per command.

## Tests

`node --test cli/test/*.test.mts orchestrator/*.test.mts board/*.test.mts`: `runs`, `dispatch`, `run`, `retry`, `status` and `logs` each have a test file under `cli/test/`, using a temp `FACTORY_HOME`, a fake project and the fake service backend.

---

# Slice two spec

Status: implemented. V2 data-only init and selected complete runtimes supersede the original copied-workflow scaffold.

## Registry

`~/.config/factory/projects.json`: `{"version":1,"projects":[{"name","root"}]}`. Identity is the canonical (realpath) Git root; name is its basename. Writes use a temp file plus rename (mode 0600) under an exclusive `projects.json.lock`; contention fails with a retry message. A malformed or unsupported file is reported and never replaced. Missing file means empty. Git worktrees are distinct roots; symlink aliases and subdirectories collapse to the root.

- `factory project add [path]` adds once, writes nothing into the project.
- `factory project ls [--json]` lists in root order, flagging a missing checkout or missing `.factory`; JSON is `{version:1, projects:[{name,root,exists,scaffold}]}`.
- `factory project rm [path]` removes only the entry. A deleted checkout is removed by its recorded absolute path. Unknown is a no-op.

## Init

`factory init [path] --profile personal|client --repo <namespace/project> --image <image> [--host <gitlab host> --project-id <n>]` (client requires both `--host` and `--project-id`) creates v2 `factory.toml`, `.env`, `.env.example`, `.gitignore` and a convenience wrapper only. Both profiles default to Pi with the OpenAI family; tracker, selection and merge defaults differ. No workflow modules, prompts, parser or dependencies are copied into the project. The wrapper calls `factory dispatch --project` with the canonical root and forwards arguments literally. CLI, scheduler, recovery and Board launch paths select a complete validated workflow through the shared resolver; see [workflow selection](execution-context.md#workflow-selection).

Inputs and existing v2 configuration are validated before writes. Creation is exclusive, existing files are preserved, symlinks and type conflicts are refused, and registration follows successful writes. A partial write can be completed by rerunning init. Unsupported existing configuration is refused; init does not convert it. No tracker calls, logins, image builds, package installs or services are performed. Authenticate Pi and the tracker separately and provision the configured sandbox image. Runtime dependencies are installed with Factory, not in the project.

`factory update --dry-run` and `--apply` report project-owned assets without creating or replacing project data or workflow overrides. Install publishes the shared runtime.


## Uninstall

Lists each registered project's `.factory` with a quoted removal command it never runs, before `--purge` removes Factory config (including the registry). Project files are never touched.

## Pi subscription provider

`pi-claude-subscription` is a Pi extension (not built into Pi) that runs `claude -p`. Host: cloned into `~/.pi/agent/extensions/pi-claude-subscription` (`git clone --depth 1 --branch <tag> https://github.com/markdlabrecque/pi-claude-subscription.git ~/.pi/agent/extensions/pi-claude-subscription && cd ~/.pi/agent/extensions/pi-claude-subscription && npm ci --omit=dev --ignore-scripts`; `pi install git:…` fails on the package's husky hook); analysis loads it via `-e <ext>/index.ts` with `--no-extensions`. Container: Sandcastle runs `pi -p --mode json --model <id>`; the image installs the CLI and extension (agent-pi layer) and the CLI authenticates with `CLAUDE_CODE_OAUTH_TOKEN` from `.factory/.env`. No OpenAI login or credential is used for these models.

---

# First slice spec

Status: implemented. The installation contracts below include later runtime-ownership and scheduler integration updates.

## Scope

Four commands that touch every layer: the command on the PATH, the manifest, a real service on systemd or launchd, and a clean removal.

```
factory install
factory doctor
factory board start | stop | status
factory uninstall [--dry-run] [--purge]
```

Out of scope for this slice: projects, `init`, dispatch, timers, `update`, config, `--json` output, adopting old `sandcastle-*` units (detect and warn only).

## Code layout

```
cli/
  bin/factory.mts            entry point, parses argv, dispatches
  src/commands/
    install.mts
    doctor.mts
    board.mts
    uninstall.mts
    dispatch.mts             one dispatcher pass: runs the selected runtime dispatch.sh
    run.mts                  factory run: one ticket now, through selected dispatch.sh --issue
    retry.mts                factory retry: clear a stopped run's record (slice three)
    status.mts               factory status: board service, scheduler health and timings, and the project's runs
    logs.mts                 factory logs (slice three; --recovery for repair logs, slice four)
    recovery.mts             factory recovery status|reset (slice four)
  src/manifest.mts           read, add entry, atomic write
  src/paths.mts              all paths in one place, honours FACTORY_HOME for tests
  src/projects.mts           project registry (slice two)
  src/runs.mts               which project a command is for, its run records and run logs (slice three)
  src/schedule.mts           launch configuration, project opt-in checks (slice four)
  src/schedule-state.mts     tick observations, state.json (slice four)
  src/recovery-state.mts     recovery episodes, budgets and attempts (slice four)
  src/recovery-claim.mts     claiming capacity, ticket and project for a repair attempt (slice four)
  src/tick-lock.mts          tick lock and process ownership (slice four)
  src/tick-cancel.mts        cancelling the active tick and its pass group (slice four)
  src/commands/schedule.mts  factory schedule on|off|status (slice four)
  src/commands/clean.mts     factory clean (slice 4.5, #96); the rules are in src/clean.mts
  src/commands/tick.mts      internal factory tick: gate on the manager, visit projects, run passes (slice four), clean after each completed pass (#97)
  src/platform/
    index.mts                picks the adapter
    systemd.mts              install, start, stop, remove a user unit
    scheduler.mts            ScheduleBackend interface and platform choice (slice four)
    scheduler-systemd.mts    factory-tick.service and .timer through systemctl (slice four)
    launchd.mts              same for a launch agent
    fake.mts                 in-memory adapter for tests
  test/
```

The CLI parses arguments with Node's `node:util` `parseArgs`. The shared runtime has private locked dependencies.

The platform adapter has one interface:

```ts
interface ServiceBackend {
  install(unit: ServiceSpec): Promise<ManifestEntry>;   // write file, reload, enable
  start(name: string): Promise<void>;
  stop(name: string): Promise<void>;
  status(name: string): Promise<'active' | 'inactive' | 'missing'>;
  remove(entry: ManifestEntry): Promise<void>;          // stop, disable, delete file, reload
}
```

## `factory install`

1. Check Node is 26.0.0 or newer. Stop with the version found if not.
2. Create the app dir `~/.local/share/factory/app/` by copying (or, with `--link`, symlinking) the repo checkout it runs from. Add a manifest entry. That is the checkout holding the running script; when the script is the installed app (the `factory` command on the PATH), it is the Factory checkout containing the current directory (one with `cli/bin/factory.mts`, `board`, `orchestrator` and `skills`). Outside any checkout, a linked install reuses its linked checkout and a copied install stops with an error rather than reinstall itself. Install prints the checkout it uses.
3. Symlink `~/.local/bin/factory` to `app/cli/bin/factory.mts`. Add a manifest entry. If `~/.local/bin` is not on the PATH, print the line to add.
4. Create the board unit from the shipped template (`factory-board.service` or `com.factory.board.plist`), with the absolute Node path filled in. Add a manifest entry. Enable it and start it.
5. Detect old `sandcastle-*` units, `~/.config/sandcastle/` and `~/.local/state/sandcastle/`. Print a warning naming them and that adoption comes in a later slice. Change nothing.
6. Print what was installed and the board URL.
7. If install stopped the scheduler, or any registered project is opted in, end with a reminder that the scheduler is off, naming the opted-in projects waiting, and to resume with `factory schedule on`. Install never turns scheduling back on.

Before replacing the app, install prepares a content-addressed runtime in `~/.local/share/factory/runtimes/` using the checkout's locked package manifests and `npm ci --include=dev --include=optional --ignore-scripts`. Applicable platform dependencies, including esbuild's executable, are mandatory even though npm marks them optional. It atomically updates `runtime.json` only after bundle preparation, app installation and service setup succeed. A failed install leaves the previous descriptor and bundle usable. Runtime ownership is durably reserved before temporary or published directories are created. A later install can remove a recorded temporary directory only when its PID/start identity is confirmed dead, and can reuse a validated published bundle after an interruption. A PID/start-identity transaction fences the entire asynchronous install or uninstall, including service setup. A competing operation fails rather than selecting a descriptor for another operation's app. Atomic metadata writes stage outside the store, so interrupted ledger or lease writes cannot turn known bundles into unrecognized store entries. Copied and linked installs both prepare independent runtime bytes; changes to a linked checkout require another install. Old bundles are retained, not garbage-collected. If a pass selects runtime A and reinstall publishes B, fresh invocations select B while that pass and its children retain A. The source content ID includes inventory bytes, modes and Node metadata; the dependency digest is pinned separately. Private SDK preparation applies Factory's pinned layout patch before dependency hashing. The [Sandcastle patch guide](sandcastle-patch.md) owns its rationale, guarded inputs, coordinated SDK/lock/specification updates, offline verification, rollback and removal. Never patch a published bundle in place. Linked installs also need reinstall to publish changed runtime bytes; editing the linked checkout does not mutate the active default runtime bundle. The bundle inventory includes `model-policy.mts` alongside its runtime consumers. V2 entrypoints already require explicit TOML settings, so bundling preserves their source bytes rather than rewriting a legacy CONFIG block. The low-level workflow now requires an explicit project root, selected runtime root/content ID and project-root cwd. It uses the bundle's private absolute executables, with process leases and complete inventory/config/template proof identity. See [shared execution context](execution-context.md). CLI run/dispatch, scheduler dispatch and refresh, Board refresh, recovery preparation, image readiness and recovery launch now resolve one complete workflow. Factory mode ignores copied local code. Explicit project mode selects a repository-contained `workflow.directory` and requires the complete closed inventory in `cli/src/runtime-assets.mts`, its manifest and private dependencies. Missing files, extra source entries, source symlinks, stale hashes or invalid dependencies fail without filling any helper from Factory. The manifest identifies bytes and modes, not their safety or trustworthiness. Custom code can change behavior, and its owner is responsible for reviewing and maintaining it. Children retain their parent's selected root/identity and saved scheduler Node/PATH. Factory-mode recovery needs no per-project code review; complete project overrides require host-owned review bound to their current source and dependency identity. Board services receive a trusted descriptor path; missing descriptors produce read-only assessment errors. See [workflow selection and manual override maintenance](execution-context.md#workflow-selection). See [selection explanation](#selection-explanation) for read-only native tracker diagnostics. New projects contain data-only assets, and role-specific additive instructions are validated and frozen in the selected execution context.

Running install again reuses existing entries and refreshes the files. It never duplicates a manifest entry. The Node 26 minimum is part of runtime bundle identity: bundles recording the previous minimum are incompatible. After upgrading to this release, reinstall once from the updated checkout using Node 26 to publish a compatible bundle; this applies to linked installs too. Resume scheduling explicitly with `factory schedule on` when ready.

## `factory doctor`

Checks, each printed as one line with pass or fail and the fix:

- Node version is 26.0.0 or newer.
- `docker`, `git`, `glab` or `gh`, `claude` or `pi` are on the PATH.
- `systemctl --user` works (Linux) or `launchctl` exists (macOS).
- Linger is enabled (Linux). A fail here is a warning, not an error.
- The manifest exists and every entry's path exists.
- The board answers on `http://127.0.0.1:4444`.

Exit code is non-zero if any hard check fails.

## `factory board`

`start`, `stop` and `status` call the platform adapter for the `factory-board` service. `status` also prints the URL.

## `factory uninstall`

Follows "Uninstall behaviour" above. The manifest also owns the exact runtime store and descriptor paths. Before removing anything, uninstall checks the runtime ownership ledger and process leases. Live or unidentifiable owners, malformed leases and unrecognized bundles stop removal; a confirmed dead PID/start identity does not. Uninstall never steals ownership based on age. Launchers acquire and transfer leases to protect the host runtime while processes are active, including detached ticket and recovery children and their cleanup. Wait for work and cleanup to finish; do not manually remove leased bundles or ownership metadata. Project-mode launches also lease the host runtime.

## Tests

Few and focused, per the project's testing rules. Run with `node --test cli/test/*.test.mts`, using `FACTORY_HOME` set to a temp dir and the fake adapter. No test touches the real systemd or launchd.

1. **Uninstall removes exactly the manifest.** Install into a temp home, add an unrelated file and an unrelated `factory-other.service` the manifest does not list, uninstall, and assert only the listed entries are gone.
2. **Install is idempotent.** Run install twice and assert the manifest has no duplicate entries and the same set of files exists.
3. **Crash recovery.** Make the adapter throw on the unit step, and assert the manifest lists the entries created before the failure, and that uninstall then cleans them.

Readiness argument/output and safety boundaries are covered by `cli/test/readiness*.test.mts`; installation unit templates retain their existing fixture and manual coverage.

## Manual check on a real machine

These are optional operator-authorized deployment checks, not outstanding source implementation or an automated merge gate. A temp `FACTORY_HOME` alone does not isolate service-manager commands. Inspect existing ownership and active work, and use exact installed identities before running these commands on a real machine:

1. `factory install`, then `systemctl --user status factory-board` (or `launchctl print gui/$UID/com.factory.board`). It is active, and `curl http://127.0.0.1:4444` answers.
2. `factory doctor` passes.
3. `factory uninstall --dry-run` lists the service, the symlink and the app dir.
4. `factory uninstall`, then confirm the exact units/agents and paths from its manifest are gone and its CLI symlink is removed. Unrelated or untracked `factory-*` and `com.factory.*` services must remain untouched; do not require a name-pattern listing to be empty.
5. `factory uninstall` again says nothing is installed and exits 0.

## First-slice completion

Implemented and closed in [#1](https://github.com/markdlabrecque/factory/issues/1). Installation, lifecycle, ownership, failure recovery and safe uninstall have offline regression coverage in CI. After successful uninstall, manifest-owned services, command, app and eligible runtime assets are removed; unrelated services and project files remain. Config and state remain unless `--purge` is passed. Runtime lease and unsafe-removal refusals still apply.

The maintained verification commands and optional live-check boundaries are in [TESTING.md](../TESTING.md). Closure is not a claim that the current revision has been installed or smoke-tested on every supported platform.
