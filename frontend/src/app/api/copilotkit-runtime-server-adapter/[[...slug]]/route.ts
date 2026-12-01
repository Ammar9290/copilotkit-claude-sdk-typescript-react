/**
 * NOT a Copilot Runtime. Harness launcher for /runtime-server-adapter —
 * https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter
 *
 * The doc's samples are standalone servers (Bun, Node HTTP, Express, Hono,
 * a Cloudflare Worker). This route starts them as real child processes on the
 * harness port range (4240–4252), from the files in
 * `src/app/runtime-server-adapter/servers/` (doc code verbatim except the port),
 * and reports whether each one answers `GET /api/copilotkit/info`.
 *
 *   GET  .../status   → state of every server (starts nothing)
 *   GET  .../start    → start every server not yet listening, then status
 *   POST .../stop     → kill the servers this route started
 *
 * The browser then talks to each server DIRECTLY (cross-origin, relying on
 * each sample's `cors: true` / default CORS), exactly like the doc's
 * "Connecting Your Frontend" section.
 */
import { execFile, spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const SERVERS = [
  { id: "bun-multi", label: "Bun · multi-route", port: 4240, runner: "bun", mode: "multi" },
  { id: "bun-single", label: "Bun · single-route", port: 4241, runner: "bun", mode: "single" },
  { id: "bun-existing", label: "Bun · existing server", port: 4242, runner: "bun", mode: "multi" },
  { id: "node-multi", label: "Node HTTP · multi-route", port: 4243, runner: "tsx", mode: "multi" },
  { id: "node-single", label: "Node HTTP · single-route", port: 4244, runner: "tsx", mode: "single" },
  { id: "node-existing", label: "Node HTTP · existing server", port: 4245, runner: "tsx", mode: "multi" },
  { id: "express-multi", label: "Express · multi-route", port: 4246, runner: "tsx", mode: "multi" },
  { id: "express-single", label: "Express · single-route", port: 4247, runner: "tsx", mode: "single" },
  { id: "express-existing", label: "Express · existing server", port: 4248, runner: "tsx", mode: "multi" },
  { id: "hono-multi", label: "Hono · multi-route", port: 4249, runner: "tsx", mode: "multi" },
  { id: "hono-single", label: "Hono · single-route", port: 4250, runner: "tsx", mode: "single" },
  { id: "hono-existing", label: "Hono · existing server", port: 4251, runner: "tsx", mode: "multi" },
  { id: "cf-worker-multi", label: "Cloudflare Worker · multi-route (local)", port: 4252, runner: "worker", mode: "multi" },
] as const;

const FRONTEND = process.cwd();
const SERVER_DIR = join(FRONTEND, "src/app/runtime-server-adapter/servers");
const TSX_CLI = resolve(FRONTEND, "../backend/node_modules/tsx/dist/cli.mjs");
const BUN =
  process.env.BUN_PATH ??
  (existsSync(join(homedir(), ".bun/bin/bun.exe")) ? join(homedir(), ".bun/bin/bun.exe") : "bun");

const g = globalThis as unknown as { __rsaChildren?: Map<string, ChildProcess>; __rsaLogs?: Map<string, string> };
const children: Map<string, ChildProcess> = (g.__rsaChildren ??= new Map());
const logs: Map<string, string> = (g.__rsaLogs ??= new Map());

async function probe(port: number, mode: string) {
  try {
    const res =
      mode === "single"
        ? await fetch(`http://localhost:${port}/api/copilotkit`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ method: "info" }),
            signal: AbortSignal.timeout(3000),
          })
        : await fetch(`http://localhost:${port}/api/copilotkit/info`, { signal: AbortSignal.timeout(3000) });
    const body = (await res.json()) as { agents?: Record<string, unknown> };
    return { up: res.ok, agents: Object.keys(body.agents ?? {}) };
  } catch {
    return { up: false, agents: [] as string[] };
  }
}

function start(s: (typeof SERVERS)[number]) {
  const env = { ...process.env, PORT: String(s.port) };
  const file = s.runner === "worker" ? "cf-worker-local.ts" : `${s.id}.ts`;
  const args = s.runner === "worker" ? [TSX_CLI, file, "multi"] : s.runner === "tsx" ? [TSX_CLI, file] : [file];
  const child = spawn(s.runner === "bun" ? BUN : process.execPath, args, { cwd: SERVER_DIR, env, windowsHide: true });
  const append = (d: Buffer) => logs.set(s.id, ((logs.get(s.id) ?? "") + d.toString()).slice(-4000));
  child.stdout?.on("data", append);
  child.stderr?.on("data", append);
  child.on("exit", (code) => {
    append(Buffer.from(`\n[exited ${code}]`));
    children.delete(s.id);
  });
  children.set(s.id, child);
}

async function status() {
  return Promise.all(
    SERVERS.map(async (s) => ({
      ...s,
      url: `http://localhost:${s.port}/api/copilotkit`,
      ...(await probe(s.port, s.mode)),
      startedHere: children.has(s.id),
      log: (logs.get(s.id) ?? "").split("\n").filter((l) => !/telemetry|caller identity/.test(l)).slice(-4).join("\n"),
    })),
  );
}

export async function GET(req: Request) {
  const action = new URL(req.url).pathname.split("/").pop();
  if (action === "start") {
    const before = await status();
    for (const s of SERVERS) {
      if (!before.find((b) => b.id === s.id)?.up && !children.has(s.id)) start(s);
    }
    // Give the processes a moment to bind.
    for (let i = 0; i < 40; i++) {
      const now = await status();
      if (now.every((x) => x.up)) return Response.json(now);
      await new Promise((r) => setTimeout(r, 750));
    }
  }
  return Response.json(await status());
}

export async function POST(req: Request) {
  if (new URL(req.url).pathname.endsWith("/stop")) {
    for (const [, c] of children) {
      // tsx re-spawns node, so kill the whole tree on Windows.
      if (process.platform === "win32" && c.pid) execFile("taskkill", ["/F", "/T", "/PID", String(c.pid)]);
      else c.kill();
    }
    children.clear();
  }
  return Response.json(await status());
}
