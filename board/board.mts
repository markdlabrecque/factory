// Run storage, mixed run/baseline capacity admission and Board assembly. Snapshot reads never inspect logs.
// Readiness is a separate passive registered-project snapshot; execution history stays independent.
import { buildReadinessData } from './readiness-view.mts';
export { buildReadinessData } from './readiness-view.mts';
import { validDelivery } from './delivery.mts';
import type { DeliveryCheckpoint } from './delivery.mts';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// Persisted transitions emit observations after authoritative locks, never on heartbeat writes.
import { observeRun } from './execution-events.mts';
import { claimLive, keyFor, newToken, ownerOf, processStart, readBaselineReservations, supervisorExclusion, withAdmission, writeDurable } from "./admission.mts";
import type { AdmissionClaim, AdmissionTx, ClaimKind } from "./admission.mts";
export { keyFor } from "./admission.mts";
import { readAssessments, requestRefresh } from "./assessment.mts";
import type { Assessment } from "./assessment.mts";
import { projectTicket, readJournal } from "./journal.mts";
const { inspectProjectLayout, projectLayoutPolicy } = await import(existsSync(new URL('./project-layout.mts', import.meta.url)) ? './project-layout.mts' : '../orchestrator/project-layout.mts');

// Run-state store + the Factory tracker board/evidence page (light/dark/system appearance).
// #126: implementationModel is an attempt snapshot; assessment.modelResolution is the current description choice.
// Invalid-model queuing and parent launch handoff are admission-locked and token-fenced.
// Presentation alone reads the journal: hidden archived cards and effective verdicts never affect readRuns or evidence.
// #150: execution admission clears proof pointers; historical proof directories remain untouched.
// Normal admission assigns executionId so retries cannot inherit manual metadata even when startedAt is retained.
// Stage visits persist for real timing, blockers and bounce stats; legacy history stays explicitly incomplete.
// Completed tickets appear in the template's latest-ten Shipped section; stopped runs remain unfinished.
// Writers (main.mts) call setStage(); each call writes <stateDir>/<key>.json and regenerates
// .factory/board.html, a self-contained snapshot that opens from disk and does not poll. The always-on
// service (board-server.mts) serves the same page over HTTP, plus buildBoardData() as JSON at /api/runs,
// which the page polls to animate live changes.
// The dispatcher calls reserveRun() as it spawns each run, so the run counts against the shared cap (in this and
// every other project's pass) before main.mts writes its own record; a launch whose process dies before that is
// forgotten rather than stopped, so the next pass retries it.
// claimRun() makes that reservation atomic through the admission record (admission.mts, #75): under its one lock it
// counts live claims and in-flight run records across every project, refuses when the cap is reached or the ticket already
// has a claim or a run in flight, then commits a claim (a token, kind `normal`, the owning pid and its start identity,
// and one more for the project's activity generation) and only then writes the record, carrying the token as `claim`.
// The dispatcher claims each ticket before spawning it and hands the claim to the child (reserveRun); main.mts adopts it
// (adoptClaim). From then on that process's board writes, its heartbeat and exit handler included, are token-fenced: a
// record that now carries another claim's token is left alone, so a stale run cannot overwrite a newer claim. A normal
// claim ends when its run reaches a terminal or parked stage, or when its owner process is gone.
// Recovery (cli/src/recovery-claim.mts) admits through admitRun in the same lock, with kind `recovery`: such a claim holds
// its ticket, a capacity slot and its whole project (no other run of the project is admitted, and it is refused while
// another run of the project is in flight) whatever its record's stage or process, until the recovery launcher's settle
// step releases it after the attempt's exact container is confirmed gone.
// markMergedOutside() (#87) moves a stopped or parked card to done when the dispatcher finds its work merged outside
// Factory, under the same lock, so a run or recovery admitted meanwhile is never overwritten.
// Each card also carries the ticket's current assessment (assessment.mts, #78), kept in its own files beside the run records.
// Assessment reads are best-effort: a broken assessment directory must not break the historical board.
// A queued card whose last good assessment facts say selected === false is left out of the snapshot (#125); other stages,
// missing or unknown selection, and raw readRuns are unaffected, and nothing is written.
// readRuns(dir, false) reads raw records without crash reconciliation, for strictly read-only refresh paths.
// stateDir: $SANDCASTLE_STATE_DIR, else .factory/state in the current repo. Set the variable to
// one shared folder (the service's) so a single board shows runs from every project and worktree.

export type Stage = "queued" | "waiting" | "setup" | "implementing" | "verifying" | "posting" | "pushing" | "ci" | "done" | "stopped";
export const TERMINAL: Stage[] = ["done", "stopped"];
// Not running and not finished: the dispatcher re-evaluates these every pass. "queued" = not started
// (the note says why), "waiting" = the implementer reported a blocker. Neither counts against capacity.
export const PARKED: Stage[] = ["queued", "waiting"];

export interface QueueReason { code: string; text: string }
export interface StageVisit { stage: Stage; at: string; note?: string; reasons?: QueueReason[] }

export interface RunState {
  iid: string;
  project?: string;
  title?: string;
  ticketUrl?: string;
  branch?: string;
  base?: string;
  stage: Stage;
  stageSince: string;
  startedAt: string;
  executionId?: string; // unique normal admission; legacy runs cannot authorize delivery
  payloadCustody?: { version: 1; nonce: string }; // private source journal pointer; never readiness/projection authority
  stopDiagnostics?: import('./execution-events.mts').StopDiagnostics;
  batchMember?: { id:string; repositoryId:string; footprint:string[]; policyIdentity?:string; attempt?:string; gate?:string; logVersion?:1 };
  implementationBaseSha?: string; // #150: actual historical before revision, preserved across repairs
  acceptanceBaseline?: { version: 1; bindingDigest: string; sha: string }; // original full-scope/current-host admission binding, never replaced by repair
  verification?: { id: string; tip: string; requirementsHash: string }; // informational host proof pointer
  delivery?: DeliveryCheckpoint; // host-only current pointer; never reconstructed from note prose
  implementationModel?: string; // chosen once by main.mts, never updated by description refresh
  modelChoice?: import('./assessment.mts').ModelChoiceMetadata; // attempt snapshot, independent of refreshed assessment
  updatedAt: string;
  pid: number;
  verdict?: string;
  mr?: string;
  note?: string;
  queueReasons?: QueueReason[]; // optional structured blockers; older writers supply note instead
  stageHistory?: StageVisit[]; // each visit ends at the next visit's timestamp
  historyComplete?: boolean; // false for pre-upgrade records or truncated history
  evidenceDir?: string;
  ticketHash?: string; // content hash of the ticket the run was built from
  ticketInput?: { hash: string; renderedSha256: string; attemptId?: string }; // host-owned frozen input manifest, located by execution identity
  parentIid?: string; // set when the ticket is a GitLab Task; the Task is closed once its branch merges
  mergedAt?: string; // when the dispatcher saw the MR merged and closed the Task or moved the ticket on; the PR's merge time when merged outside Factory
  mergedOutside?: { pr: number; matchedBy: "branch" | "title" }; // #87: a stopped or parked card whose work a person merged outside Factory
  starting?: boolean; // reserved by the dispatcher at launch; main.mts clears it with its first write
  // Set while a recovery attempt owns the ticket: its attempt number, its UUID (#74) and the record's stage/note before the claim.
  recovery?: { attempt: number; id?: string; from?: { stage: Stage; note?: string; stageSince?: string } };
  // The admission claim token this record was written under (#75); writes from a process holding another token are dropped.
  claim?: string;
}

export interface BoardRun extends RunState {
  key: string;
  originalVerdict?: string;
  manuallyCorrected?: boolean;
  evidenceUrl?: string;
  activity?: string; // newest line of the agent's log, for a run that is in progress
  activityAt?: string; // when that log was last written
  assessment?: Assessment; // the ticket as the tracker shows it now (assessment.mts, #78); never part of the run record
}

const expand = (p: string) => (p.startsWith("~/") ? resolve(homedir(), p.slice(2)) : resolve(p));
export const stateDir = () => expand(process.env.SANDCASTLE_STATE_DIR || ".factory/state");
const boardFile = () => resolve(".factory/board.html");
const templateFile = resolve(dirname(fileURLToPath(import.meta.url)), "board.template.html");
const now = () => new Date().toISOString();

let project: string | undefined;
/** Name this process's runs by project so one shared board can tell repos apart. */
export function setProject(name: string): void {
  project = name;
}

// The claim token this process holds (adoptClaim/holdClaim). Set: setStage writes only a record carrying that token.
let held: string | undefined;
/** Fence this process's board writes with `token`. */
export function holdClaim(token: string | undefined): void {
  held = token;
}

/** Take over the claim the record of `iid` carries (the dispatcher's reservation) for this process and fence later
 *  writes with it. A tokenless manual start acquires a normal claim under the supplied cap (default one).
 *  Throws when the record's claim was superseded/released or project exclusion/capacity refuses admission. */
export function adoptClaim(iid: string, dir = stateDir(), cap = 1): string | undefined {
  return withAdmission(dir, tx => {
    const exclusion = supervisorExclusion(tx.state, project, realpathSync(process.env.FACTORY_PROJECT_ROOT ?? process.cwd()));
    if (exclusion) throw Error(exclusion);
    const key = keyFor(iid, project), launch = process.env.FACTORY_LAUNCH_CLAIM;
    let record: RunState | undefined;
    try { record = JSON.parse(readFileSync(resolve(dir, `${key}.json`), 'utf8')); }
    catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
    if (record !== undefined && (!record || typeof record !== 'object' || Array.isArray(record)
      || record.iid !== iid || !['queued','waiting','setup','implementing','verifying','posting','pushing','ci','done','stopped'].includes(record.stage)))
      throw Error('Run ownership is unknown; manual start held');
    const token = record?.claim, claim = tx.state.claims[key];
    if (token && claim?.token === token && (!launch || launch === token)) {
      claim.owner = ownerOf(process.pid); tx.commit(); held = token; return token;
    }
    // A dispatched/recovery child cannot turn a failed handoff into a fresh manual launch.
    // A genuine manual retry may replace only a terminal/parked historical token with no current ownership.
    if (launch || token && (claim && claimLive(claim) || !record || ![...TERMINAL, ...PARKED].includes(record.stage)))
      throw Error(`#${iid}'s launch claim is no longer held; another run owns the ticket now`);
    const admitted = admitRun(tx, dir, { iid, project, pid: process.pid, cap });
    if (!admitted.ok) throw Error(admitted.reason);
    tx.commit(); writeRecord(dir, admitted.key, admitted.run); held = admitted.token; return held;
  });
}

function write(file: string, text: string) {
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Record stage changes, not heartbeats. Parked reason changes start a new blocker episode.
 *  A reopened completed ticket starts a new lifecycle; retries from stopped retain their visits. */
export function trackStage(previous: Partial<RunState>, next: RunState, at: string): RunState {
  const reopened = previous.stage === "done" && next.stage !== "done";
  const stored = Array.isArray(previous.stageHistory) ? previous.stageHistory : [];
  const visits = reopened ? [] : stored.filter(v => v && typeof v.stage === "string" && Number.isFinite(Date.parse(v.at)));
  let complete = reopened || (!previous.stage ? true : previous.historyComplete === true && visits.length === stored.length);
  if (!visits.length && previous.stage && !reopened) {
    visits.push({ stage: previous.stage, at: previous.stageSince || at, note: previous.note, reasons: previous.queueReasons });
    complete = false;
  }
  // An older project writer can update stage without adding visits. Never call that history complete.
  if (previous.stage && visits.length && visits.at(-1)!.stage !== previous.stage) {
    visits.push({ stage: previous.stage, at: previous.stageSince || at, note: previous.note, reasons: previous.queueReasons });
    complete = false;
  }
  const last = visits.at(-1);
  if (last && previous.stage && !PARKED.includes(previous.stage) && previous.stageSince && last.at !== previous.stageSince) complete = false;
  const reasons = PARKED.includes(next.stage) ? next.queueReasons : undefined;
  const note = PARKED.includes(next.stage) || next.stage === "stopped" ? next.note : undefined;
  if (!last || last.stage !== next.stage || (PARKED.includes(next.stage) &&
      (last.note !== note || JSON.stringify(last.reasons) !== JSON.stringify(reasons)))) {
    visits.push({ stage: next.stage, at, note, reasons });
  }
  // Bound a pathological retry loop without claiming its retained totals are complete.
  if (visits.length > 1000) { visits.splice(0, visits.length - 1000); complete = false; }
  return { ...next, stageHistory: visits, historyComplete: complete };
}

export function setStage(iid: string, patch: Partial<RunState>): void {
  if (patch.delivery !== undefined && !validDelivery(patch.delivery)) throw Error('Invalid host delivery checkpoint');
  withAdmission(stateDir(), tx => writeStage(tx, iid, patch));
  renderBoard();
}

function writeStage(tx: AdmissionTx, iid: string, patch: Partial<RunState>): void {
  const exclusion = supervisorExclusion(tx.state, project, realpathSync(process.env.FACTORY_PROJECT_ROOT ?? process.cwd()));
  if (exclusion) throw Error(exclusion);
  const activeClaim = tx.state.claims[keyFor(iid, project)];
  if (activeClaim?.kind==='rerun' || activeClaim && claimLive(activeClaim) && activeClaim.token !== held) return;
  mkdirSync(stateDir(), { recursive: true });
  const file = resolve(stateDir(), `${keyFor(iid, project)}.json`);
  let cur: Partial<RunState> = {};
  if (existsSync(file)) {
    try {
      cur = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      /* corrupt or mid-write: start fresh */
    }
  }
  if(cur.batchMember && (!held || activeClaim?.kind!=='normal' || activeClaim.token!==held || !claimLive(activeClaim)))return;
  if (held && cur.claim !== held) return; // fenced: the record belongs to a newer claim
  const stageChanged = patch.stage && patch.stage !== cur.stage;
  const at = now();
  const next = trackStage(cur, {
    startedAt: at,
    ...cur,
    ...patch,
    executionId: patch.executionId ?? (!held && patch.startedAt && patch.startedAt !== cur.startedAt ? newToken() : cur.executionId),
    iid,
    project,
    pid: patch.pid ?? process.pid,
    updatedAt: at,
    stageSince: stageChanged || !cur.stageSince ? at : cur.stageSince,
    queueReasons: patch.queueReasons ?? (stageChanged || Object.prototype.hasOwnProperty.call(patch, "note") ? undefined : cur.queueReasons),
  } as RunState, at);
  writeRecord(stateDir(), keyFor(iid, project), next);
  // A normal run that finished or parked lets go of its claim (a recovery claim is released only by settling).
  if (held && patch.stage && (TERMINAL.includes(patch.stage) || PARKED.includes(patch.stage))) {
    try {
      if (activeClaim?.kind === 'normal' && activeClaim.token === held) { delete tx.state.claims[keyFor(iid, project)]; tx.commit(); }
    } catch {
      /* its owner exiting releases it too */
    }
  }
}

/** Record a run the dispatcher has just spawned (process `pid`), before the run writes for itself. It counts as
 *  in flight while `pid` lives; if `pid` exits before main.mts clears `starting`, readRuns() drops the record. With
 *  `patch.claim`, the claim this process took is handed to `pid` (unless the run already adopted it). */
export function reserveRun(iid: string, pid: number, patch: Partial<RunState> = {}): void {
  if (!patch.claim) {
    setStage(iid, { ...patch, stage: "setup", note: "starting", starting: true, pid });
    return;
  }
  const dir = stateDir(), key = keyFor(iid, project);
  const reserved = withAdmission(dir, (tx) => {
    const claim = tx.state.claims[key];
    // A child can adopt or cancel before its parent returns from spawn. Never undo either transition.
    if (!claim || claim.token !== patch.claim || claim.kind !== "normal" || claim.owner.pid !== process.pid) return false;
    let cur: RunState;
    try { cur = JSON.parse(readFileSync(resolve(dir, `${key}.json`), "utf8")); }
    catch { return false; }
    if (cur.claim !== patch.claim || !cur.starting) return false;
    claim.owner = ownerOf(pid);
    tx.commit();
    const at = now();
    writeRecord(dir, key, trackStage(cur, { ...cur, ...patch, stage: "setup", note: "starting", starting: true, pid, updatedAt: at }, at));
    return true;
  });
  if (reserved) renderBoard();
}

export type Claim = { ok: true; run: RunState } | { ok: false; reason: string };
const inFlight = (r: RunState) => !TERMINAL.includes(r.stage) && !PARKED.includes(r.stage);

export interface AdmitOptions {
  iid: string;
  pid: number;
  cap: number;
  projectRoot?: string;
  project?: string;
  patch?: Partial<RunState>;
  /** `recovery`: holds the project and is refused while any other run of the project is in flight. Default `normal`. */
  kind?: ClaimKind;
  /** Recovery: the attempt's UUID, recorded on the claim. */
  attempt?: string;
  /** Trusted host transition only. The durable reservation supplies the execution token; prepare retains exact initialization for replay. */
  rerun?: { batch:string; prepare:(run:RunState,current:RunState|undefined)=>RunState; admitted?:(run:RunState,claim:AdmissionClaim)=>void };
  /** Runs under the lock after the shared checks, with the ticket's current record; may throw to refuse (its message is
   *  the reason, nothing is written) or return more fields for the record. */
  also?: (current: RunState | undefined, busyKeys: ReadonlySet<string>) => Partial<RunState> | void;
}
export type Admitted = { ok: true; key: string; token: string; claim: AdmissionClaim; current?: RunState; run: RunState } | { ok: false; reason: string };

/** The admission check, inside withAdmission (claimRun, and recovery's claim): adds the claim to `tx.state` and returns
 *  the record to write, or the reason. Commits and writes nothing itself. */
export function admitRun(tx: AdmissionTx, dir: string, o: AdmitOptions): Admitted {
  if (!Number.isSafeInteger(o.cap) || o.cap <= 0) return { ok: false, reason: 'admission cap must be a positive safe integer' };
  const proj = o.project ?? project;
  const key = keyFor(o.iid, proj);
  const kind = o.kind ?? "normal";
  if(kind==='rerun')return {ok:false,reason:'Preserving rerun reservations require the exact host transition, not generic admission'};
  const root = realpathSync(o.projectRoot ?? process.env.FACTORY_PROJECT_ROOT ?? process.cwd());
  const exclusion = supervisorExclusion(tx.state, proj, root);
  if (exclusion) return { ok: false, reason: exclusion };
  const baselines = readBaselineReservations(dir);
  if (baselines.some(b => b.project.tracker.project === proj || b.project.root === root))
    return { ok: false, reason: 'project held by acceptance baseline cleanup' };
  // A scoped batch pass must not delete or reconcile an outsider's stale starting reservation.
  const runs = readRuns(dir, !o.patch?.batchMember, tx);
  const reserved = tx.state.claims[key];
  const transition = o.rerun && reserved?.kind==='rerun' && reserved.rerun?.batch===o.rerun.batch && o.patch?.batchMember?.id===o.rerun.batch;
  if(o.rerun && (!transition || kind!=='normal'))return {ok:false,reason:'Rerun has already been admitted or lost its exact reservation; never relaunch it'};
  const claims = Object.entries(tx.state.claims).filter(([k, c]) => claimLive(c) && !(transition && k===key));
  const current = runs.find((r) => r.key === key);
  const rerunHold=claims.find(([,c])=>c.kind==='rerun' && (keyFor('namespace',c.project)===keyFor('namespace',proj) || c.rerun?.root===root));
  if(rerunHold)return {ok:false,reason:`Project held by preserving rerun ${rerunHold[1].rerun?.batch}; explicit named resume required`};
  // A legacy launch has no batch footprint contract. Never replace a batch record or race a live batch member.
  if (!o.patch?.batchMember && (current?.batchMember || runs.some(r => r.project === proj && r.batchMember && (inFlight(r) || r.stage==='waiting' && r.batchMember.gate==='approved'))))
    return {ok:false,reason:'batch work requires owned batch dispatch'};
  if (o.patch?.batchMember && claims.some(([,c]) => c.project===proj && !runs.some(r=>r.claim===c.token && r.batchMember)))
    return {ok:false,reason:'project has a live claim without a known batch footprint'};
  const own = tx.state.claims[key];
  if (own && claimLive(own) && !transition) return { ok: false, reason: `#${o.iid} already has a run in flight (${own.kind} claim, process ${own.owner.pid})` };
  if (current && inFlight(current) && !(transition && current.executionId===reserved.token && current.batchMember?.id===o.rerun!.batch)) return { ok: false, reason: `#${o.iid} already has a run in flight (${current.stage}, process ${current.pid})` };
  // Recovery holds its project: while an attempt (running, or with its container's removal unconfirmed) owns a ticket, no other run of that project starts.
  const holder = claims.find(([k, c]) => k !== key && c.project === proj && (c.kind === "recovery" || c.kind === 'rerun'));
  if (holder) return { ok: false, reason: `project ${proj ?? "(unnamed)"} is held by recovery on #${holder[1].iid}` };
  if (kind === "recovery") {
    const other = claims.find(([k, c]) => k !== key && c.project === proj)?.[1].iid ?? runs.find((r) => r.key !== key && r.project === proj && inFlight(r))?.iid;
    if (other) return { ok: false, reason: `project ${proj ?? "(unnamed)"} has #${other} in flight; recovery needs the project to itself` };
  }
  // Count normal run rows without mutating them during batch dispatch. A missing/invalid PID or an
  // unreadable start is ambiguous; only a positively dead process loses its slot. Live claims,
  // recovery ownership and baseline cleanup are independent fences, even for a dead row PID.
  const occupying = runs.filter(r => !(transition && r.key===key) && inFlight(r) && (!o.patch?.batchMember || !Number.isSafeInteger(r.pid) || r.pid<=0 || processStart(r.pid)!==null));
  const busy = new Set([...claims.map(([k]) => k), ...occupying.map((r) => r.key)]);
  if (busy.size + baselines.length >= o.cap) return { ok: false, reason: `no capacity: ${busy.size + baselines.length} ${baselines.length ? 'run(s)/baseline(s)' : 'run(s)'} in flight, cap ${o.cap}` };
  let extra: Partial<RunState> | void;
  try {
    extra = o.also?.(current,busy);
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
  if (kind === 'delivery' && (!current || !validDelivery(current.delivery) || current.delivery.state !== 'ci-waiting')) return { ok: false, reason: 'no valid waiting delivery checkpoint' };
  const at = now();
  const token = transition ? reserved.token : newToken();
  const claim: AdmissionClaim = { token, project: proj ?? "", iid: o.iid, kind, owner: ownerOf(o.pid), at, ...(o.attempt ? { attempt: o.attempt } : {}) };
  tx.state.claims[key] = claim;
  if (kind !== "recovery") tx.state.generations[claim.project] = (tx.state.generations[claim.project] ?? 0) + 1;
  const { key: _key, evidenceUrl: _url, activity: _a, activityAt: _at, ...cur } = (transition ? {} : current ?? {}) as Partial<BoardRun>;
  if (kind === 'delivery') {
    return { ok: true, key, token, claim, current, run: { ...current!, claim: token } };
  }
  let run = trackStage(cur, { startedAt: at, ...cur, stage: "setup", note: "starting", starting: true, ...o.patch, ...extra,
    queueReasons: undefined, iid: o.iid, project: proj, pid: o.pid, claim: token,
    verification: undefined, delivery: undefined, payloadCustody: undefined, recovery: kind === 'normal' ? undefined : cur.recovery,
    executionId: kind === "normal" ? token : cur.executionId, updatedAt: at, stageSince: at } as RunState, at);
  if(transition) {
    try { run=o.rerun!.prepare(run,current); }
    catch(e){return {ok:false,reason:(e as Error).message};}
    if(run.executionId!==token || run.claim!==token || run.starting!==false || run.batchMember?.id!==o.rerun!.batch)return {ok:false,reason:'Invalid fresh rerun initialization'};
  }
  return { ok: true, key, token, claim, current, run };
}

/** Write a claimed run's record (temp file + rename). */
export function writeRecord(dir: string, key: string, run: RunState, origin?: import('./execution-events.mts').Origin, reason?: import('./execution-events.mts').Reason): void {
  mkdirSync(dir, { recursive: true });
  const file = resolve(dir, `${key}.json`);
  let previous: Partial<RunState> = {};
  try { previous = JSON.parse(readFileSync(file, 'utf8')); } catch { /* no usable previous observation */ }
  writeDurable(file, JSON.stringify(run, null, 2));
  observeRun(dir, previous, run, origin ?? (run.recovery?.id ? 'recovery' : 'runner'), reason);
}

/** Atomically claim a slot under the shared cap and ownership of ticket `iid` for process `pid` (see admitRun). Refused,
 *  writing nothing, when `cap` runs are already in flight across every project in the state folder, when the ticket has
 *  a claim or a run in flight, or when recovery holds the project. The record is written as a reservation (stage
 *  `setup`, note `starting`, `starting: true`, the claim token) over the ticket's existing record, keeping its other
 *  fields (branch, evidence). It does not render the board; reserveRun() or the run's own writes do. */
export function claimRun(o: AdmitOptions & { dir?: string }): Claim {
  const dir = o.dir ?? stateDir();
  return withAdmission(dir, (tx) => {
    const a = admitRun(tx, dir, o);
    if (!a.ok) return a;
    // The durable rerun fence remains authoritative until the exact projection is durable. A replay under that fence
    // can finish conversion; once normal admission commits, no later caller can receive launch authority again.
    if(o.rerun) {writeDurable(resolve(dir,`${a.key}.json`),JSON.stringify(a.run,null,2));tx.commit();o.rerun.admitted?.(a.run,a.claim);}
    else {tx.commit();writeRecord(dir,a.key,a.run);}
    return { ok: true, run: a.run };
  });
}

/** #153: reserve only delivery ownership, without a new execution, stage transition or repair charge. */
export function claimDelivery(o: Omit<AdmitOptions, 'kind'> & { dir?: string }): Claim {
  return claimRun({ ...o, kind: 'delivery' });
}

/** Persist then release only this observer's token. No tracker calls occur under the lock. */
export function finishDelivery(dir: string, proj: string, iid: string, token: string, checkpoint: DeliveryCheckpoint, note: string): boolean {
  return withAdmission(dir, tx => {
    const key = keyFor(iid, proj), c = tx.state.claims[key];
    if (!c || c.kind !== 'delivery' || c.token !== token || !claimLive(c)) return false;
    const cur = readRuns(dir, false).find(r => r.key === key);
    if (!cur || cur.claim !== token || !validDelivery(cur.delivery) || cur.delivery.state !== 'ci-waiting' || !validDelivery(checkpoint)
      || cur.executionId !== checkpoint.executionId || !['proofId','executionId','project','ticket','kind','host','repository','projectId','number','url','branch','base','sha'].every(k => cur.delivery![k] === checkpoint[k])) return false;
    const at = now(), merged = checkpoint.state === 'merged';
    writeRecord(dir, key, trackStage(cur, { ...cur, delivery: checkpoint, stage: merged ? 'done' : 'waiting',
      stageSince: cur.stage === (merged ? 'done' : 'waiting') ? cur.stageSince : at,
      updatedAt: at, claim: undefined, note }, at)); // dispatch sets run.mergedAt only after tracker advancement
    delete tx.state.claims[key]; tx.commit();
    return true;
  });
}

/** Queue an unresolved description atomically with admission. Only the launch token may cancel its own
 * unstarted reservation; a direct start or stale dispatcher cannot replace somebody else's new attempt. */
export function queueModelProblem(iid: string, patch: Pick<RunState, "title" | "ticketUrl" | "base" | "note">,
  launchToken?: string, dir = stateDir()): boolean {
  const key = keyFor(iid, project);
  const queued = withAdmission(dir, (tx) => {
    const claim = tx.state.claims[key];
    let cur: Partial<RunState> = {};
    try { cur = JSON.parse(readFileSync(resolve(dir, `${key}.json`), "utf8")); }
    catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") return false; }
    if(cur.batchMember || claim?.kind==='rerun')return false;
    const ownsReservation = !!launchToken && claim?.token === launchToken && claim.kind === "normal"
      && cur.claim === launchToken && cur.starting === true;
    if (claim && !ownsReservation && (claim.kind === "recovery" || claimLive(claim))) return false;
    if (cur.stage && !PARKED.includes(cur.stage) && !ownsReservation) return false;
    const at = now();
    writeRecord(dir, key, trackStage(cur, { startedAt: at, ...cur, ...patch, iid, project, pid: process.pid,
      stage: "queued", stageSince: cur.stage === "queued" ? cur.stageSince ?? at : at, updatedAt: at,
      starting: undefined, claim: undefined, queueReasons: undefined } as RunState, at));
    if (ownsReservation) { delete tx.state.claims[key]; tx.commit(); }
    return true;
  });
  if (queued) renderBoard();
  return queued;
}

/** #87: move a stopped or parked card to `done` because its work merged outside Factory. Records the PR (`mr`), its
 *  merge time (`mergedAt`) and `mergedOutside`; the verdict and the rest of the record are kept. Under the admission lock,
 *  so it cannot overwrite a run admitted meanwhile: refused (false, nothing written) when the ticket holds a live claim, or
 *  its record is gone, already merged, or no longer at stage `from`. */
export function markMergedOutside(iid: string, from: Stage, pr: { number: number; url: string; mergedAt: string; matchedBy: "branch" | "title"; checkpoint?: DeliveryCheckpoint },
  dir = stateDir()): boolean {
  const key = keyFor(iid, project);
  const done = withAdmission(dir, (tx) => {
    if (supervisorExclusion(tx.state, project, realpathSync(process.env.FACTORY_PROJECT_ROOT ?? process.cwd()))) return false;
    const c = tx.state.claims[key];
    if (c && claimLive(c)) return false;
    let cur: RunState;
    try {
      cur = JSON.parse(readFileSync(resolve(dir, `${key}.json`), "utf8"));
    } catch {
      return false;
    }
    if (cur.batchMember || cur.stage !== from || cur.mergedAt || ![...PARKED, "stopped"].includes(cur.stage)) return false;
    if (cur.delivery) {
      const d = pr.checkpoint;
      if (!validDelivery(cur.delivery) || !validDelivery(d) || d.state !== 'merged' || d.number !== pr.number || d.url !== pr.url
        || !['proofId','executionId','project','ticket','kind','host','repository','projectId','number','url','branch','base','sha'].every(k => d[k] === cur.delivery![k])) return false;
    } else if (pr.checkpoint) return false;
    const at = now();
    writeRecord(dir, key, trackStage(cur, { ...cur, stage: "done", stageSince: at, updatedAt: at, queueReasons: undefined, mr: pr.url,
      ...(pr.checkpoint ? { delivery: pr.checkpoint } : {}), mergedAt: pr.mergedAt, mergedOutside: { pr: pr.number, matchedBy: pr.matchedBy }, note: `merged outside Factory (matched by ${pr.matchedBy})` }, at), 'reconciliation', 'merged');
    return true;
  });
  if (done) renderBoard();
  return done;
}

/** Delete a run record (the dispatcher clears parked records for tickets that left the queue, and a launch it claimed
 *  but could not spawn). With `claim`, that normal claim is released too. */
export function removeRun(iid: string, claim?: string): void {
  withAdmission(stateDir(),tx=>{
    const key=keyFor(iid,project), file=resolve(stateDir(),`${key}.json`), held=tx.state.claims[key];
    let cur:RunState;try{cur=JSON.parse(readFileSync(file,'utf8'));}catch{return;}
    if(cur.batchMember || held?.kind==='rerun')return;
    if(claim) {
      if(cur.claim!==claim || held?.token!==claim || held.kind!=='normal')return;
      rmSync(file,{force:true});delete tx.state.claims[key];tx.commit();
    } else if(!held)rmSync(file,{force:true});
  });
  renderBoard();
}

/** Read every run. Normally reconcile crashed processes and drop dead unstarted reservations. Pass reconcile=false
 *  for refresh: even a dead process's historical record must remain byte-for-byte untouched. */
export function readRuns(dir = stateDir(), reconcile = true, admission?:AdmissionTx): BoardRun[] {
  if (!existsSync(dir)) return [];
  const runs: BoardRun[] = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    try {
      const file = resolve(dir, f);
      const raw=readFileSync(file,'utf8');
      let s: RunState = JSON.parse(raw);
      if (s.implementationBaseSha !== undefined && !/^[0-9a-f]{40,64}$/.test(s.implementationBaseSha)) throw Error('invalid implementation baseline');
      if (s.verification !== undefined && (!s.verification || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s.verification.id) || !/^[0-9a-f]{40,64}$/.test(s.verification.tip) || !/^(?:[0-9a-f]{16}|[0-9a-f]{64})$/.test(s.verification.requirementsHash))) throw Error('invalid verification pointer');
      if (reconcile && !TERMINAL.includes(s.stage) && !PARKED.includes(s.stage) && s.pid !== process.pid && !alive(s.pid)) {
        let removed=false;
        const settle=(tx:AdmissionTx)=>{
          const key=f.replace(/\.json$/,''), claim=tx.state.claims[key];
          // Reconciliation is a write: exact raw CAS and the same shared fence as admission/removal.
          // Never stop/delete a projected transition, a newer row or a row whose normal owner is live/unknown.
          if(readFileSync(file,'utf8')!==raw || claim && (claim.kind==='rerun' || claim.token!==s.claim || claim.kind!=='recovery' && claimLive(claim)))return;
          if(s.starting){rmSync(file,{force:true});removed=true;return;}
          const at=now();
          s=trackStage(s,{...s,note:`process ${s.pid} exited without finishing (last stage: ${s.stage})`,stage:'stopped',stageSince:at},at);
          writeRecord(dir,key,s,'reconciliation','process-exited');
        };
        if(admission)settle(admission);else withAdmission(dir,settle);
        if(removed)continue;
      }
      runs.push({ ...s, key: f.replace(/\.json$/, "") });
    } catch {
      /* skip unreadable file */
    }
  }
  return runs.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}

/** What an in-progress run is doing now: the last line of its newest agent log (`<branch>-*.log` in the project's
 *  `.factory/logs`, found next to the evidence folder). Read-only, and only for runs that are neither parked nor finished. */
export function latestActivity(run: RunState): { activity: string; activityAt: string } | undefined {
  if (TERMINAL.includes(run.stage) || PARKED.includes(run.stage) || !run.branch || !run.evidenceDir) return undefined;
  const dir = resolve(run.evidenceDir, "..", "..", "logs");
  try {
    const newest = readdirSync(dir)
      .filter((n) => n.startsWith(`${run.branch}-`) && n.endsWith(".log"))
      .map((n) => ({ file: resolve(dir, n), at: statSync(resolve(dir, n)) }))
      .sort((a, b) => b.at.mtimeMs - a.at.mtimeMs)[0];
    if (!newest) return undefined;
    const size = Math.min(newest.at.size, 8192);
    const fd = openSync(newest.file, "r");
    let text: string;
    try {
      const buf = Buffer.alloc(size);
      readSync(fd, buf, 0, size, newest.at.size - size);
      text = buf.toString("utf8");
    } finally {
      closeSync(fd);
    }
    const last = text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).pop();
    return last ? { activity: last.length > 200 ? last.slice(0, 199) + "…" : last, activityAt: newest.at.mtime.toISOString() } : undefined;
  } catch {
    return undefined; // no log yet, or an unreadable one
  }
}

// Presentation must not propagate a damaged journal into setStage/renderBoard or unrelated evidence access.
// Mutations still use strict journal reads and fail closed rather than overwriting damaged metadata.
function presentationJournal(run: BoardRun) {
  if (!run.project) return undefined;
  try { return projectTicket(readJournal(stateDir(), { project: run.project, iid: run.iid }), run); }
  catch { return undefined; }
}

/** Board snapshot shared by the embedded page data and GET /api/runs. mode "http" links evidence through the
 *  service's /evidence route; "file" links the folder directly. */
export function buildBoardData(mode: "file" | "http"): { runs: BoardRun[]; generatedAt: string } {
  const assessments = readAssessments(stateDir());
  const runs = readRuns(stateDir(), false).flatMap((r) => {
    const view = presentationJournal(r);
    if (view?.archived) return [];
    const assessment = assessments.get(r.key);
    // #125: a queued card whose last successfully read facts confirm deselection leaves the snapshot. Only an explicit
    // false hides it; the raw record stays, so later refreshes reassess it and restored selection brings it back.
    if (r.stage === "queued" && assessment?.facts?.selected === false) return [];
    return [{
      ...r,
      originalVerdict: r.verdict,
      verdict: view?.verdict ?? r.verdict,
      manuallyCorrected: !!view?.correction,
      assessment,
      evidenceUrl: !r.evidenceDir ? undefined : mode === "http" ? `/evidence/${encodeURIComponent(r.key)}/` : `file://${r.evidenceDir}/`,
      // Agent logs are not browser data. Historical evidence remains available through its explicit route.
    }];
  });
  return { runs, generatedAt: now() };
}

/** Record a card refresh generation. The server starts its read-only worker separately. Reads and writes no run. */
export function requestRefreshFor(key: string): void {
  const run = readRuns(stateDir(), false).find((r) => r.key === key);
  if (!run) throw new Error("not found");
  requestRefresh(stateDir(), key, run.iid, run.project);
}

const embed = (data: unknown) =>
  readFileSync(templateFile, "utf8").replace("/*__DATA__*/null", () => JSON.stringify(data).replace(/</g, "\\u003c"));

export function buildPage(mode: "file" | "http"): string {
  return embed({ ...buildBoardData(mode), readiness: buildReadinessData(stateDir()) });
}

/** Render evidence using the board's shell. Evidence pages never poll, so media keeps playing. */
export function buildEvidencePage(run: BoardRun, files: { name: string; kind: string; url: string; text?: string; truncated?: boolean }[]): string {
  const view = presentationJournal(run);
  const projected = { ...run, originalVerdict: run.verdict, verdict: view?.verdict ?? run.verdict, manuallyCorrected: !!view?.correction };
  return embed({ evidence: { run: projected, files, url: `/evidence/${encodeURIComponent(run.key)}/` } });
}

export function renderBoard(): void {
  // Shared state/owned cleanup may still settle while this checkout is unsupported. Do not create project artifacts.
  if (!projectLayoutPolicy(inspectProjectLayout(process.cwd()), 'existing').allowed) return;
  mkdirSync(dirname(boardFile()), { recursive: true });
  write(boardFile(), buildPage("file"));
}
