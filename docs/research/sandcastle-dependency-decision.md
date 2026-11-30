# Sandcastle dependency decision spike

**Status:** completed source-research recommendation; not an adopted implementation decision or rollout approval.

**Tracking:** [dependency-only spike 349](https://github.com/markdlabrecque/factory/issues/349), separated from [YAML/workflow spike 348](https://github.com/markdlabrecque/factory/issues/348).

**Baseline:** Factory `f19bd97f67ef4b1fd91742bfb348398710559f90`; locked `@ai-hero/sandcastle` 0.14.0. Research performed 2026-11-30. Scope is the dependency decision, not YAML design, a new engine or a security certification.

## Executive verdict

**Recommend a focused Factory-owned Docker execution/isolation component for the batch-first architecture, rather than retaining Sandcastle as its foundational runtime abstraction. Retain the dependency temporarily for existing consumers; do not remove it now.**

Factory already owns the product orchestration and its authoritative state: selection, admission, dependencies, model policy, independent reviews, candidate identity, branch publication and operator handoff. Its explicit-batch execution path already calls Docker directly and runs private Pi role sessions outside candidate containers. Sandcastle's high-level worktree/agent runner is therefore not the foundation of that path. Wrapping new batch orchestration around it would add an abstraction Factory has already substantially bypassed.

This is not a recommendation to recreate Sandcastle. Own a small Docker **execution boundary**, not another tracker scheduler, agent framework, workflow engine or general multi-backend sandbox product. Keep Pi for agent/model execution and Docker for container mechanics. Preserve existing Factory authority modules outside the component.

The cost is real: Factory becomes responsible for the remaining lifecycle gaps and their verification. The current direct-Docker implementation is a starting point, not a production-complete replacement for every Sandcastle consumer. The original non-batch runner, its recovery adapter and image-build convenience still depend on Sandcastle. Remove the package only after those uses have an explicit disposition and saved work remains recoverable.

## Evidence and provenance

Repository paths below refer to the baseline and are the durable reproduction sources. The upstream package was read from an existing local extraction at `/tmp/sc-src-Zo8IoT/x/package`; that path is temporary, not a durable artifact or future download instruction. Before relying on its source, an offline SHA-256 comparison checked **all 95 package files listed in `cli/src/sandcastle-patch.json` against their original `before` hashes: 95 matched, zero mismatches**. This binds the inspected files to the repository's pinned preimage specification, not to an independently verified registry signature.

No dependency installation/update, provider call, Docker experiment, production connection, service change or shipping source change was performed for this spike. Prior prototype results are not necessary for this recommendation and were not re-certified here. No automated tests or fixtures were written, changed or reviewed. Source inspection establishes architectural use, not runtime safety.

### Actual ownership map

| Responsibility | Actual owner / evidence | Consequence |
| --- | --- | --- |
| Batch submission, fixed membership, owned branch, resume and historical handoff | `cli/src/batch.mts`, `batch-dispatch.mts`, `batch-delivery.mts`, `batch-journey.mts` | Factory is already the batch coordinator and delivery authority. |
| Candidate construction, tests and independent review gate | `orchestrator/batch-candidate.mts`, `batch-review.mts` | Not delegated to a Sandcastle workflow engine. |
| Batch candidate/scratch command execution | `orchestrator/batch-checkout.mts:runCheckout` | Direct Docker create/inspect/start/remove; no Sandcastle import in this transport. |
| Batch model role sessions and tool mediation | `orchestrator/batch-sandbox.mts:providerSession`, `toolLessTurn`, `reviewSession` | Private host Pi subprocesses with separate histories; candidate commands run through Docker. Do not move credentials into candidate containers to imitate the old runner. |
| Original non-batch sandbox, worktree and agent run | `orchestrator/main.mts` imports `createSandbox`, `pi`, and `docker`; calls `createSandbox` and `sandbox.run` | Sandcastle remains a real functional dependency, not removable as an unused package. |
| Recovery container/workspace lifecycle | `orchestrator/recovery-sandbox.mts:createOwnedSandbox`, `gitWorkspace`; composed in `main.mts` | Factory already replaced Sandcastle's recovery worktree lifecycle, but still passes a Sandcastle-created Pi provider with `buildPrintCommand`. |
| Image build convenience | `orchestrator/dispatch.sh` calls selected Sandcastle CLI `docker build-image`; `context.mts` and `config-read.mts` expose that CLI path | Dependency removal must replace or retire this operator behavior too. |
| Immutable dependency bundles and layout adaptation | `cli/src/runtime-bundle.mts`, `runtime-assets.mts`, `sandcastle-patch.mts`, `docs/sandcastle-patch.md` | Removing the SDK eventually simplifies a concrete package/patch contract; it does not remove runtime identity or leases. |
| Container runtime and agent runtime | Docker daemon/CLI and Pi CLI respectively | These remain dependencies; “Factory-owned” does not mean owning a container runtime or model SDK. |

### What Sandcastle still buys

The original runner gets an integrated worktree/container handle, setup hooks, command execution, Pi print-command/stream/session handling and run logging. Its image CLI handles project layout and UID/GID-oriented build behavior. Replacing that path is not equivalent to replacing a single `docker run` call.

The inspected package exposes many other providers (Podman, E2B, Vercel, Daytona, Modal, bwrap, Seatbelt and Sprites). Factory's inspected standard call sites select Docker. Their presence is useful upstream functionality but is not evidence that Factory needs to maintain or replace those backends. Optional peer dependencies are not proof that all those SDKs are installed: do not inflate the dependency-cost argument with that assumption.

### Evidence of abstraction mismatch

1. `recovery-sandbox.mts` explicitly explains why recovery bypasses `createSandbox`: worktree pruning/removal, branch refresh and writable common-Git mounts do not fit preservation and ownership requirements. Its implementation instead builds attempt-private Git metadata and imports a tip with a checked ref update.
2. Upstream `dist/chunk-G2R53CVZ.js:resolveGitMounts` derives and mounts parent Git metadata; `WorktreeDockerSandboxFactory` combines pruning and worktree creation. This corroborates the recovery rationale. It is not a claim that every Sandcastle use is exploitable or that Docker is a hostile-code security boundary.
3. `batch-checkout.mts` selects a different execution model: pinned image/commit, streamed candidate pack, no host mounts, network disabled, non-root user, read-only root, bounded tmpfs/CPU/memory/PIDs, dropped capabilities and inspected configuration. It verifies private ownership before exact removal. This is the stronger starting seam for batch command execution, not a reason to copy legacy mounts into it.
4. Factory maintains a guarded 95-file SDK inventory with 13 changed files and 69 path substitutions for `.factory` layout support (`docs/sandcastle-patch.md`). These are deliberate compatibility costs, not a reason to weaken checks or assume upstream cannot improve.

## Options

| Option | Benefits | Costs / risks | Disposition |
| --- | --- | --- | --- |
| Keep Sandcastle as foundational abstraction | Least immediate change to original runner; retain upstream integrated lifecycle, agent adapters and backend breadth | Batch safety and orchestration still remain Factory-owned; does not eliminate direct Docker/recovery implementations; continues layout-patch and upstream compatibility work | Keep operationally during transition, not recommended as future batch foundation. |
| Narrow Sandcastle behind a Factory adapter | Can isolate legacy call sites; retain useful Pi/image/lifecycle helpers while reducing coupling at call sites | Still ships/prepares the SDK while Factory owns the important batch semantics; an adapter cannot erase incompatible lifecycle assumptions; no independently packaged minimal upstream component was established in this research | Useful transitional tactic, not the preferred end state on present evidence. |
| Focused Factory-owned Docker component | Fits existing batch transport; explicit command/ownership contract; fewer overlapping lifecycle authorities; no need to reproduce unused providers | Factory must own daemon uncertainty, cancellation, cleanup/restart reconciliation, output/resource limits and cross-platform verification; removal must address legacy consumers | **Recommended destination**, with explicit acceptance gates before removal or rollout. |

Performance superiority, lower total cost and stronger sandbox security have not been measured. The recommendation rests on scope fit and existing responsibility ownership, not those unproved claims.

## Recommended component boundary

A small internal module/package, initially in this repository. Do not make it a general public SDK as part of dependency removal.

**Own:**

- Validated execution specifications: pinned image ID, approved argv, candidate input and explicit container/resource policy. Reject arbitrary runtime options that bypass policy.
- Bounded Docker CLI operations; create intent and authenticated container identity; inspected settings before execution.
- Candidate materialization and command execution without host Git metadata, host auth files or a Docker socket in the payload.
- Bounded output and unambiguous result states: completed with a known command exit; cancelled/timed out; unavailable/unknown. Transport success alone is not a passing test.
- Exact-owner cancellation/removal, positive absence checks and durable handoff to existing host custody/reconciliation when interrupted. Cleanup uncertainty retains ownership/capacity; no age-only cleanup or broad prune.

**Do not own:** ticket selection, workflow graph interpretation, dependency inference, model/billing policy, Pi sessions/auth acquisition, independent review, acceptance verdicts, branch merges, tracker writes, scheduler, Board, runtime leases or release promotion. Integrate with those existing owners rather than duplicating them.

Start from `batch-checkout.mts`. Recovery is a separate writable/saved-work profile, not automatically compatible with the batch transport. Avoid a universal `run(anything, any mounts)` API that dissolves the security boundary. Distinct reviewed profiles are preferable if recovery support is retained.

Copy ideas rather than whole bundled SDK chunks. The inspected upstream package is MIT licensed, copyright Matt Pocock; retain its notice for copied/substantial upstream code and record provenance. License permission does not remove the need to understand or maintain copied code.

## Removal conditions and migration

1. **Choose supported product paths.** Inventory original `run`/dispatch, scheduled/recovery/image-build behavior and complete project-code overrides. Decide which remain supported and which retire. Batch-first strategy is not evidence that old runs can be discarded or silently converted.
2. **Define the narrow execution contract.** Reuse batch transport but close durable create-intent, host-death/restart, ambiguous daemon/attach/removal and bounded-cleanup gaps. Do not infer these are solved by a `finally` block or process-local UUID.
3. **Validate the chosen implementation.** Cheap contract tests first, then small real Docker lifecycle checks for normal completion, rejection, cancellation, host death and exact-owner cleanup. Verify Linux/macOS Docker environments actually supported; no cross-platform parity claim from one Linux source inspection. This spike designs no test fixtures.
4. **Address remaining SDK uses.** Either deliberately retire legacy paths with saved-work handling, or replace their worktree/agent/session/setup/logging behavior under current proof and ownership contracts. Replace/retire image build convenience; preserve instructions for constructing compatible images. This is the largest variable in effort.
5. **Remove package and patch in one coherent release change.** Update package/lock, runtime inventory/preparation, context/config-read/dispatch consumers, relevant docs and applicable tests. Complete project overrides remain self-contained and cannot be transparently rewritten. Published bundles remain immutable; active invocations and unresolved custody keep their original dependencies/leases. Do not edit old bundles or declare their proof compatible with new bytes.

Rough human engineering estimates (not measured commitments): contract/design 1–2 days; batch-component hardening and focused boundary verification 3–6 days; each retained legacy/recovery/image integration collectively another 5–10 days; packaging/docs/final acceptance 2–4 days. Approximately **6–12 days for a batch-focused component milestone**, **11–22 days for fuller dependency removal**, depending on legacy decisions and uncovered failures. Wider provider/backend parity is excluded. These ranges overlap in reusable work and should not be summed twice.

## What would change the verdict?

- A requirement for multiple sandbox backends or upstream features that materially exceed the maintenance cost of a Docker-only boundary.
- Evidence that Sandcastle exposes a suitably narrow, independently usable lifecycle surface with configurable project layout and exactly the required ownership/cancellation semantics; the adapter option should then be reconsidered.
- A product decision to preserve the original integrated runner as the dominant workflow rather than the batch-first direction in `STRATEGY.md`.
- Real lifecycle experiments showing that Factory's narrow transport cannot meet the requirements at acceptable cost. A failed experiment should revise the plan, not weaken the ownership gate.

## Outcome and remaining decisions

The dependency-decision spike is complete at source-research level: **own the focused batch execution component; keep Sandcastle only while remaining supported paths still require it.** Immediate uninstall/replacement is not approved or ready.

Owner decisions before implementation: disposition of original non-batch/recovery entrypoints; supported Docker host platforms; whether project overrides retain historical SDK dependencies independently; approval of the execution contract and first hardening milestone. None requires choosing YAML syntax first.

This memo intentionally does not complete spike 348, validate its prototype, establish a new production configuration format, or claim runtime/CI acceptance. The next work should be the bounded execution-contract/hardening ticket, not another combined YAML/engine/runtime rewrite.

Documentation verification: `node --test --test-concurrency=4 --test-timeout=120000 cli/test/documentation*.test.mts` passed all 8 tests (zero failures/skips). This checks existing documentation contracts, not the architectural recommendation or new runtime behavior. The full runtime suite was not run for this report-only change. The 95-file pinned-source comparison above is a separate read-only provenance check.
