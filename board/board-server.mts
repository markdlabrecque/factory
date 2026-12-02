// Passive GET snapshots use trusted registered identities and never reconcile runs, read agent logs or probe.
import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from 'node:http';
import { pathToFileURL } from 'node:url';
import { closeSync, createReadStream, existsSync, openSync, readdirSync, readSync, statSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { buildBoardData, buildReadinessData, buildEvidencePage, buildPage, readRuns, requestRefreshFor, stateDir } from "./board.mts";
import { executeRefresh } from "./refresh-worker.mts";
import { ArchiveRefused, archiveTicket } from "./tickets.mts";
import { startAction } from './execution-events.mts';
import { buildSupervisorData } from './supervisor.mts';
// Only an authenticated archive request records an explicit control, with actor identity unknown.

// Always-on board: GET / renders the page from the shared state dir on every request.
// GET /api/runs preserves its run snapshot. GET /api/readiness and /api/supervisor are separate passive projections.
// Supervisor reads use the versioned CLI pages; success/error are no-store and never invoke controls or notification.
// Neither endpoint accepts project paths or initiates probes. The page polls every 10s.
// POST /api/projects/<project>/tickets/<iid>/archive requires x-factory: 1 and validates current history eligibility
// under the admission lock. Only journal state changes; raw records and evidence remain accessible. Errors are JSON.
// GET /api/timers returns the scheduler strip's data (timers.mts): each factory-tick timer's state and next run, read-only
// from the service manager ("unknown" when that fails), with no last-run or history data. Queries do not block HTTP.
// The page polls it every 10s. Standalone installs without cli/ return no entries and hide the strip.
// GET /evidence/<run-key>/ uses the board shell with image/video/text previews and back navigation.
// GET /evidence/<run-key>/<file> serves originals. Text previews are bounded to 64 KiB.
// POST /api/refresh/<run-key> (header x-factory-refresh: 1, which a cross-site page cannot send) starts a read-only
// worker to recheck that ticket (#78), even with scheduling off. It runs only the project's bounded --refresh-only
// command, never ticket work. The server stays tracker-agnostic; missing roots and command failures are recorded.
// Run directly: node board-server.mts   (Node 26.0.0+; no build step)
// Env: PORT (default 4444), HOST (default 127.0.0.1), SANDCASTLE_STATE_DIR.

const PORT = Number(process.env.PORT || 4444);
const HOST = process.env.HOST || "127.0.0.1";
const TYPES: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".webm": "video/webm", ".mp4": "video/mp4",
  ".md": "text/plain; charset=utf-8", ".json": "application/json", ".php": "text/plain; charset=utf-8",
  ".cjs": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".log": "text/plain; charset=utf-8",
};
function previewText(file: string): string {
  const fd = openSync(file, "r");
  try {
    const buffer = Buffer.alloc(64 * 1024);
    return buffer.subarray(0, readSync(fd, buffer, 0, buffer.length, 0)).toString("utf8");
  } finally {
    closeSync(fd);
  }
}

// timers.mts reads the service manager through ../cli, which the standalone installers don't copy. Load it on demand so
// those boards still serve everything else and hide the unavailable strip rather than report a manager failure.
async function timerSnapshot() {
  if (!existsSync(new URL('./timers.mts', import.meta.url)) || !existsSync(new URL('../cli/src/platform/scheduler.mts', import.meta.url))) {
    return { generatedAt: new Date().toISOString(), timers: [] };
  }
  try {
    return await (await import("./timers.mts")).readTimers();
  } catch {
    return { generatedAt: new Date().toISOString(), timers: [{ id: "factory-tick.timer", name: "factory-tick", state: "unknown",
      reason: "Timer status could not be read." }] };
  }
}

// Host CLI is optional in standalone Board installs. Its status command is the only projection/policy source.
async function readSupervisorStatus(root: string, offset: number) {
  if (!existsSync(new URL('../cli/src/commands/supervisor.mts', import.meta.url))) throw Error('Host inspection unavailable');
  const { supervisorCommand } = await import('../cli/src/commands/supervisor.mts');
  const { paths } = await import('../cli/src/paths.mts');
  let body = '';
  await supervisorCommand(paths(), 'status', [], { project: root, json: true, offset: String(offset) }, { output: text => { body = text; } });
  return JSON.parse(body);
}
export function handleRequest(req: IncomingMessage, res: ServerResponse): void {
  try {
    const url = new URL(req.url || "/", "http://x");
    if (url.pathname === '/api/supervisor') {
      res.setHeader('cache-control', 'no-store');
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.setHeader('x-content-type-options', 'nosniff');
      if (req.method !== 'GET') { res.writeHead(405, { allow: 'GET' }); return void res.end('{"error":"GET required"}'); }
      const offsets = url.searchParams.getAll('offset'), offset = offsets[0] ?? '0';
      if (offsets.length > 1 || !/^(0|[1-9]\d*)$/.test(offset) || !Number.isSafeInteger(Number(offset)) || [...url.searchParams.keys()].some(k => k !== 'offset')) {
        res.writeHead(400); return void res.end('{"error":"Only a nonnegative safe integer offset is supported; project paths and controls are not accepted"}');
      }
      void buildSupervisorData(stateDir(), Number(offset), { read: readSupervisorStatus }).then(body => { res.writeHead(200); res.end(JSON.stringify(body)); })
        .catch(() => { res.writeHead(503); res.end('{"error":"Supervisor observation UNKNOWN; no repair attempted"}'); });
      return;
    }
    const archive = /^\/api\/projects\/([^/]+)\/tickets\/(\d+)\/archive$/.exec(url.pathname);
    if (archive) {
      res.setHeader("content-type", "application/json; charset=utf-8");
      res.setHeader("cache-control", "no-store");
      if (req.method !== "POST" || req.headers["x-factory"] !== "1") {
        res.writeHead(405, { allow: "POST" });
        return void res.end(JSON.stringify({ error: "POST with x-factory: 1 required" }));
      }
      const target = { project: decodeURIComponent(archive[1]), ticket: archive[2] };
      const done = startAction(stateDir(), target, 'ticket-archive', 'board');
      try {
        const result = archiveTicket(stateDir(), { project: target.project, iid: target.ticket }, true, "board");
        done(result.changed ? 'changed' : 'no-op');
        res.writeHead(200);
        return void res.end(JSON.stringify({ archived: true, run: result.run }));
      } catch (error) {
        done(error instanceof ArchiveRefused ? 'refused' : 'failed');
        res.writeHead(409);
        return void res.end(JSON.stringify({ error: error instanceof Error ? error.message : "Archive failed" }));
      }
    }
    const refresh = /^\/api\/refresh\/([^/]+)$/.exec(url.pathname);
    if (refresh) {
      if (req.method !== "POST" || req.headers["x-factory-refresh"] !== "1") {
        res.writeHead(405, { "content-type": "text/plain", allow: "POST" });
        return void res.end("POST with x-factory-refresh: 1");
      }
      const key = decodeURIComponent(refresh[1]);
      requestRefreshFor(key);
      void executeRefresh(key);
      res.writeHead(202, { "content-type": "application/json", "cache-control": "no-store" });
      return void res.end('{"requested":true}');
    }
    if (url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      return void res.end(buildPage("http"));
    }
    if (url.pathname === "/api/timers") {
      void timerSnapshot().then((body) => {
        res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" });
        res.end(JSON.stringify(body));
      });
      return;
    }
    if (url.pathname === '/api/readiness') {
      if (req.method !== 'GET') { res.writeHead(405, { allow: 'GET' }); return void res.end('GET required'); }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
      return void res.end(JSON.stringify(buildReadinessData(stateDir())));
    }
    if (url.pathname === "/api/runs") {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" });
      return void res.end(JSON.stringify(buildBoardData("http")));
    }
    const m = /^\/evidence\/([^/]+)\/(.*)$/.exec(url.pathname);
    if (m) {
      const key = decodeURIComponent(m[1]);
      const run = readRuns(stateDir(), false).find((r) => r.key === key);
      if (!run?.evidenceDir || !existsSync(run.evidenceDir)) throw new Error("not found");
      const name = decodeURIComponent(m[2]);
      if (!name) {
        const items = readdirSync(run.evidenceDir, { withFileTypes: true })
          .filter((f) => !f.name.startsWith(".") && f.isFile()).sort((a, b) => a.name.localeCompare(b.name))
          .map(({ name }) => {
            const file = resolve(run.evidenceDir!, name);
            const type = TYPES[extname(name).toLowerCase()] || "";
            const kind = type.startsWith("image/") ? "image" : type.startsWith("video/") ? "video" : type.startsWith("text/") || type === "application/json" ? "text" : "file";
            return { name, kind, url: `/evidence/${encodeURIComponent(key)}/${encodeURIComponent(name)}`,
              ...(kind === "text" ? { text: previewText(file), truncated: statSync(file).size > 64 * 1024 } : {}) };
          });
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        return void res.end(buildEvidencePage(run, items));
      }
      const file = resolve(run.evidenceDir, basename(name)); // basename: files directly in the folder only
      if (!existsSync(file) || !statSync(file).isFile()) throw new Error("not found");
      res.writeHead(200, { "content-type": TYPES[extname(file).toLowerCase()] || "application/octet-stream", "content-length": statSync(file).size });
      return void createReadStream(file).pipe(res);
    }
    throw new Error("not found");
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
}
// Importable handler lets offline fixtures exercise production routing without opening a socket.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const server = createServer(handleRequest);
  server.listen(PORT, HOST, () => {
    const address = server.address();
    console.log(`Sandcastle board at http://${HOST}:${typeof address === "object" && address ? address.port : PORT}`);
  });
}
