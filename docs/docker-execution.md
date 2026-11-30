<!-- Authoritative D1 Docker execution, image-capability, budget and candidate contracts, with scoped real-Linux feasibility evidence. -->
# Factory-owned Docker execution: D1

**Status: D1 contracts and executable feasibility proof, not an integrated executor.**
The approved [foundation plan](design/docker-foundation-plan.md) and
[agent-in-container ADR](adr/0002-agents-work-inside-containers.md) control the design.
D2–D6 still own durable lifecycle/reconciliation, actual role transport, materialization,
review/test integration, installed cutover/removal and end-to-end acceptance. No current
CLI launch, supervisor, scheduler, recovery path or old batch evidence becomes Docker
Foundation-ready by shipping these files. There is no new operational CLI command here.

The new boundary has **no Sandcastle adapter, host-agent fallback, old configuration or
evidence conversion, setup hooks, Compose or project services**. Projects/operators
supply trusted prebuilt **local** images. Factory execution neither builds nor pulls.
One agent role has one bounded session; tests get fresh offline containers. An approved,
operator-only local proof-image build is a development prerequisite, not a runtime feature.
Do not run a provision/build command merely because image preflight fails.

## Contract modules and authority

- [`docker-contract.mts`](../orchestrator/docker-contract.mts): typed roles, immutable input/
  owner/policy binding, one effective budget resolver, independent command/cleanup outcomes,
  non-overridable isolation, selected-family image holds and aggregate retention accounting.
- [`docker-candidate.mts`](../orchestrator/docker-candidate.mts): pure full-snapshot validation
  and a host-derived addition/edit/deletion plan. It performs no host writes, Git operations
  or archive unpacking.
- Both runtime files are in the [immutable runtime inventory](../cli/src/runtime-assets.mts).
  Execution identity binds the complete runtime and dependency digests, exact image ID,
  base/candidate/requirements digests, project/batch/ticket/run/attempt/nonce, role, model
  policy, effective budgets, effective UID/GID and literal test argv. A changed input creates
  a different binding. Labels/names discover resources; they are **not deletion authority**.
  D1 does not retrofit the old batch transport's evidence list or claim D4 integration.

Agent roles are analysis, implementation, test review, code review, recovery, supervisor
and gate review. All use Pi/high with the existing selected-family model policy. Tests have
no model or credential and bind their bounded literal argv. Reviewer/analyst inputs are
read-only with separate scratch; implementation/recovery and disposable tests have private
writable workspaces. Root filesystems are read-only, all capabilities dropped, with
no-new-privileges, private PID/IPC/cgroup namespaces, no host mounts/socket/auth stores,
no inherited environment, no daemon log files, zero message-queue bytes and 1,024 open files
per process. The host must explicitly choose and inspect its approved role entrypoint,
UID/GID, environment and workdir instead of trusting image defaults. The D1 specification
is policy/data, not an implementation of that role launcher.

Command facts are known exit, timeout, cancellation, transport loss or unknown completion.
Cleanup independently records confirmed absence, retained, pending, unknown or identity
mismatch. A known zero exit does not prove cleanup; absence does not prove command success.
Only confirmed exact absence releases resource capacity. Output overflow is explicitly
truncated; losing required structured evidence holds. No result classification grants
publication or independent review authority. Local timeouts do not bound remote billing.

## Image capability contract

`assessDockerImage` requires a fresh host-bound image/probe/attempt observation, effective
non-root UID/GID, supported Linux/amd64 endpoint, real Pi/native tools and the **selected**
family's integration/model registry. Missing provisioning holds with a reason; no family
or model substitution is permitted. This is not an authentication or paid-provider check.

The inspectable image-native proof entrypoint is
[`capabilities.mjs`](../scripts/docker-foundation-d1/capabilities.mjs). It loads the real Pi
runtime, built-in OpenAI Responses implementation/SDK, real Pi extension loader and
`pi-claude-subscription` registration. It resolves all six fixed models:

| Family/provider | Small | Mid | Large |
| --- | --- | --- | --- |
| `openai` | `gpt-6-luna` | `gpt-6.1-terra` | `gpt-6.1-sol` |
| `pi-claude-subscription` | `claude-haiku-5-5` | `claude-sonnet-5-5` | `claude-opus-5-5` |

It exercises the real read/write/edit/bash/find/grep/ls tools, checks their file results and
runs the real Claude executable's `--version`. Registration's attempted `claude auth status`
is intercepted and **denied before execution**, not replaced with fabricated authentication.
The resulting unauthenticated warning is expected. No login/auth command or generation
function runs. Credentials are an in-memory empty store; automatic model refresh/network
resolution is disabled. A fetch guard records fetch attempts, while Docker network `none`
blocks egress; the counter is not an exhaustive OS socket trace. Neither registration nor
`--version` is a live model smoke.

### Frozen local proof image and public closure

The local-only accepted image is:

`sha256:957cbccdd3e00b23f9827d60a073c16773251ed5c4a1a0e3acf6615c16c52e8d`

[`proof-image.json`](../scripts/docker-foundation-d1/image/proof-image.json) records its
entrypoint, effective user, platform, source-asset hashes and bounded evidence summary.
[`artifacts-manifest.json`](../scripts/docker-foundation-d1/image/artifacts-manifest.json)
and [`package-lock.json`](../scripts/docker-foundation-d1/image/package-lock.json) freeze
all **125** npm packages with versions, resolved origins, SRI and SHA-256, plus both native
vendor artifacts. The complete [installed-file inventory](../scripts/docker-foundation-d1/image/installed-tree.json)
records every relative file path/mode/hash and contained symlink; the manifest binds its
canonical tree digest, distinct from the raw JSON file hash in `proof-image.json`. The lock SHA-256 is
`1944d61d0da4e99e143bb2958dea54cc72d06b6014a1adcb546c5e58067e8e71`.

| Input | Pin |
| --- | --- |
| Pi / Pi AI | `1.5.2` / `1.5.2` |
| OpenAI SDK | `7.19.0` |
| `pi-claude-subscription` | `1.6.0`, commit `0c3fcc3652a4d506ec9389bf4ba357d50104623d` |
| Real Claude Linux/x64 executable package | `@anthropic-ai/claude-code-linux-x64@2.1.321` |
| fd | `10.3.0`, commit `d38148f0aabdd073b4080cde770f679f3197b920` |
| ripgrep | `14.1.1`, commit `4649aa9700619f94cf9c66876e9549d83420e16c` |
| Operator-approved local Node base | `sha256:baa1e9f114af18f0e8164f333eadde0e0502b4449a2fb7687bd7b42e58f8dc2f` |

The base is operator-trusted, not an anonymously reproducible/public base. Its content
address and environment **keys** were checked; it has no ONBUILD, healthcheck or declared
volumes. Its unrelated `/app` and home content was removed from the visible filesystem
(`/app` may be recreated empty by the builder). The derivative was checked non-root:
`/app` and `/home/node` empty, `/root` absent. Deleted lower layers still exist: this is not
forensic secret erasure or a hostile-image audit. The image stays local and must not be
published. Node is `24.22.3`; no host Pi, auth/config/extension tree or dotenv was copied.

The extension's upstream development pins are Pi `1.4.0`; this proof loads it against
`1.5.2`. The real offline registration/tool checks pass, but paid/session compatibility is
**not proved**. The Claude version is within its declared `>=2.1.0,<2.2.0` range. Native
fd/rg artifacts use verified tag-to-commit refs and published artifact digests (GitHub's fd
asset digest; ripgrep's checksum asset). Nothing uses a moving branch/latest installer.

### Operator-only preparation and offline review

The existing accepted local image can be tested **without downloading or building**:

```sh
python3 scripts/docker-foundation-d1/probe.py --image sha256:957cbccdd3e00b23f9827d60a073c16773251ed5c4a1a0e3acf6615c16c52e8d --phase capabilities
python3 scripts/docker-foundation-d1/probe.py --image sha256:957cbccdd3e00b23f9827d60a073c16773251ed5c4a1a0e3acf6615c16c52e8d --phase storage
```

Both are explicit, opt-in, credential-free real-Docker checks, not ordinary CI. Approve
access to that local image/endpoint first. Each prints its private evidence directory and
records exact resource identities, durable creation intent, effective settings, outcomes
and exact-owned cleanup. Unknown creation/removal responses retain custody; never prune
resources discovered by label alone. The scripts have bounded host commands, output,
private scratch mounts and no host/container socket mount. They never restart a project
or run its exporter. Do not execute them with Python `-O` (assertion checks are required).

For an **independently approved operator provisioning attempt**, `prepare.py stage` needs
a *new*, private scratch directory. With `--artifacts-from /approved/owned/artifact-cache`
it copies and verifies only the frozen artifacts offline. Alternatively the explicit
`--allow-public-downloads` option downloads only exact frozen public URLs/digests, without
credentials/proxies. It requires an already-provisioned npm `11.20.0`, isolated empty npm
configs, runs cache seeding/`npm ci` offline with scripts/audit/funding/update checks disabled,
and verifies the complete installed tree: 15,749 files, eight contained symlinks,
459,951,426 bytes, canonical digest
`7a1f38bd6fe73692cadfbea2aaf3c556da8e101035fb8c43be725179167c0b58`.
Private scratch is capped at 3 GiB of staged file bytes and is never a global install.
Public build-context modes are set explicitly inside its private root. `prepare.py verify`
checks an existing scratch's entire artifact/SRI and installed-tree closure without npm,
Docker or network calls.

Only then may the operator separately build that staged `build/` context with
`DOCKER_BUILDKIT=0 docker build --network=none --pull=false`. The recipe uses the exact
already-local base. This is **not** a Factory build path, and the above commands do not
provision anything. Image bytes/IDs can differ across rebuilds because of build timestamps;
freeze the resulting exact ID and run both complete gates again. Never reuse another
image's evidence or automatically obtain an alternative base. The public acquisition path
is separately explicit; the fresh offline staging path was actually reproduced.

## New execution-document schema

The D1 parser accepts the following **execution-only contract document**, not a complete
replacement project file for today's CLI. The [configuration reference](project-config.md#d1-execution-document-version-3)
owns its fields/defaults/ceilings. Do not install this as a working project configuration
before the D5 clean-break cutover. There is no v2/`sandbox.setup` branch in the new parser.

```toml
version = 3
[execution]
image = "project/factory-image:operator-built"
[execution.agent]
cpus = 2
memory_mib = 4096
pids = 256
wall_seconds = 900
workspace_mib = 4096
output_mib = 4
export_mib = 16
changed_paths = 1000
[execution.test]
cpus = 1
memory_mib = 2048
pids = 256
wall_seconds = 840
workspace_mib = 2048
output_mib = 4
```

## Proven retained storage and all-write accounting

The real endpoint was Linux/amd64 Docker Engine `29.9.2`, cgroup v2, local volume driver.
A named local-driver **tmpfs** volume has explicit byte/inode limits; a read-only,
non-root, no-network data-retention anchor keeps its mount alive. It is one fixed `sleep`
process: no listener, project service, second agent, project code or exporter. Its exact
identity is private and it receives no role/session/credential mounts. This is a storage
resource helper, **not** a services/Compose architecture or cross-session environment.

The helper's 0.05 CPU / 64 MiB / eight PIDs are subtracted from the one session budget.
Thus agent default writer is 1.95 CPU / 4,032 MiB / 248 PIDs, test default writer is
0.95 CPU / 1,984 MiB / 248 PIDs; aggregate remains 2/1 CPU, 4/2 GiB and 256 PIDs.
No cross-role resources overlap in the proof.

| Location | Byte bound | Inode bound | Treatment |
| --- | --- | --- | --- |
| `/workspace` | agent 4 GiB; test 2 GiB | 131,072 / 65,536 | private named tmpfs; read-only helper attachment |
| `/session` (including HOME/Pi state) | 64 MiB | 4,096 | private per writer |
| `/tmp` | 64 MiB | 4,096 | private per writer |
| `/artifacts` | 16 MiB | 1,024 | private, data-only, never candidate input |
| writer `/dev/shm` | 1 MiB | 256 | explicit tmpfs override |
| helper `/dev/shm` | 1 MiB | 256 | accounted separately, no role code |
| `/credentials` | 1 MiB | 64 | read-only; empty for every D1 proof |

Root and image layers are read-only. Docker-generated `/etc/hosts`, `/etc/hostname`,
`/etc/resolv.conf` and ordinary `/dev` creation deny writes to the effective user.
`/dev/mqueue` has RLIMIT_MSGQUEUE=0. `/proc`, `/sys`, device/PTY interfaces are kernel
interfaces, not unbounded writable regular-file disks; process/kernel RAM, PID and
open-file limits still apply. No claim of protection against hostile kernels/images is
made. Daemon log files are disabled; host capture rejects over-limit required evidence.
Host Docker metadata/immutable image layers and host coordinator overhead are not falsely
presented as guest workspace quota. The bounded proof archive is 4,608 bytes, not the disk
quota mechanism.

Each writable mount was independently filled to **ENOSPC by bytes and by inodes**. The
workspace allowed exactly 4,294,967,296 / 2,147,483,648 data bytes, and 131,071 / 65,535
created files (root uses the remaining inode). The scratch limits were also exhausted.
This stress uses the approved **8 GiB memory ceiling**, shared with the helper, so a
workspace quota can actually be reached. It does not claim all tmpfs bytes are usable
under default RAM: default memory may OOM earlier. Separately, all real Pi/provider/native
tool checks and a live descendant ran under **each default** without OOM; recorded writer
memory peaks were 244,850,688 and 212,250,624 bytes, PID peaks 26. These are small offline
preflight/workload observations, not performance guarantees for future model sessions.

Writable-file caps sum to 4,242 / 2,194 MiB including both shared-memory mounts, independent
of process RAM caps. `retainedStorageProfile` also exposes a conservative host RAM
reservation (8,338 / 4,242 MiB), deliberately double-counting tmpfs rather than assuming
pages remain charged to a stopped task's cgroup. D2 must retain that capacity until storage
absence, not just process exit. These are accounting reservations, not raised process
memory ceilings or a second scheduler.

The parent and descendant deliberately ignored SIGTERM; the host stopped the writer,
observed exit 137/PID 0 and `docker top` refusal **before** `docker cp` from the read-only
anchor. The anchor's process list was unchanged through extraction and its write probe
failed EROFS. Trusted host code inspected archive entries/content without recursive
unpacking. Both profiles retained the edited native-tool file, generated file and heartbeat
file. Exit 137 is **not a successful implementation result** or an approved candidate.
All exact probe containers and named volumes were removed and absence confirmed.

Retention depends on that live mount anchor; it is **not reboot/daemon-restart durable**.
Unexpected anchor loss is work loss/uncertainty, never authority to restart a role or
manufacture success. Durable production reconciliation and crash-window acceptance are D2,
not established by the small probe's own fsynced private custody journal.

## Candidate format and refusal policy

A trusted host decoder supplies a **complete snapshot** of canonical paths, explicit
entry types, exact modes and bounded byte chunks. No agent Git index/history/config or
agent-provided exporter supplies candidate authority. A pinned host base manifest contains
regular-file path/mode/size/SHA-256. Additions/edits come from validated file bytes; omissions
against that base become deletions. File modes are exactly 0644 or 0755; directories are
0700 or 0755 and have no Git content. Empty directories do not become Git objects.

Reject the whole export on traversal/absolute/drive/backslash/control/invalid UTF-8 paths,
paths over 512 UTF-8 bytes, any `.git` component (case-insensitive), duplicates, file/directory
collisions, unsafe modes, symlinks, hardlinks, submodules, special/unknown entries, workspace
byte/inode excess or changed-path/export-byte excess. Implicit parent directories consume
the inode budget too. Source repositories with unsupported entries must hold **before
launch**, not silently lose them at export. D3 still must implement that materialization
and trusted bounded archive decoder; this D1 API is not an unchecked tar extractor.

Do **not** blanket-drop `.factory`, dotfiles, tracked configuration or legitimate source
named `session`/`artifacts`. Actual session/credential/artifact mounts are outside
`/workspace` and excluded by construction. This does not prevent a malicious agent copying
an accessible selected credential into arbitrary source/output: general agent egress and
selected-role credential exposure are explicitly accepted, not solved by filename filters.
No credentials are present in this D1 proof.

Changed regular-file entries (including a mode-only change's body) are retained as
immutable base64 data up to the export cap; fully unchanged large files bind to their
pinned host objects. Oversized changed files are rejected, never
silently truncated. Deletions and chmod-only changes count toward changed paths. Complete
validation produces base/candidate manifest digests and a delta plan **before any host
materialization**; later host writes must use that plan, never recursively unpack raw tar
or execute exported artifacts.

## Verification and remaining gates

See [Testing](../TESTING.md#docker-foundation-d1) for the cheap units and opt-in proof.
The two proof phases above passed on the one accepted exact image; the repository summary
binds their source assets. Independent review and full-engine/live-provider acceptance are
separate. D2–D6, actual paid OpenAI/Anthropic calls, selected live credential handoff,
network-enabled research, real role transport, review isolation wiring, tracker/publication
and copied-install cutover are **NOT RUN / not implemented in D1**. No push, PR, merge,
deployment, host service/config change or registry publication is part of this proof.
