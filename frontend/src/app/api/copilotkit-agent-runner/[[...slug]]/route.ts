/**
 * Durable runtime for /backend/agent-runner —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner
 *
 * The doc's step-2 route verbatim: `BuiltInAgent` + `SqliteAgentRunner` with a
 * file `dbPath`. Harness glue: `basePath`, creating `./data` (the runner does
 * not), and one extra harness-only path, `__harness/replay?threadId=`, which
 * opens a SECOND SqliteAgentRunner on the same file and replays the thread —
 * proof the history lives in the file, not in the first runner's memory.
 */
import { mkdirSync } from "node:fs";
import { firstValueFrom, toArray } from "rxjs";
// @ts-expect-error harness: @types/better-sqlite3 is not installed (types are not needed at runtime)
import Database from "better-sqlite3";
import { CopilotRuntime, BuiltInAgent, createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";
import { SqliteAgentRunner } from "@copilotkit/sqlite-runner";

mkdirSync("./data", { recursive: true }); // harness: SqliteAgentRunner needs the folder to exist

// #region doc
const runtime = new CopilotRuntime({
  agents: { default: new BuiltInAgent({ model: "openai/gpt-6-luna" }) },
  runner: new SqliteAgentRunner({ dbPath: "./data/threads.db" }),
});
// #endregion doc

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-agent-runner",
});

async function harnessReplay(req: Request): Promise<Response> {
  const threadId = new URL(req.url).searchParams.get("threadId") ?? "";
  const db = new Database("./data/threads.db", { readonly: true });
  const rows = db
    .prepare("SELECT COUNT(*) AS runs FROM agent_runs WHERE thread_id = ?")
    .get(threadId) as { runs: number };
  db.close();
  // Without identifyUser the runtime records threads under owner "" (see thread_owners),
  // so the second runner must connect as that same caller.
  const fresh = new SqliteAgentRunner({ dbPath: "./data/threads.db" });
  let events: { type: string }[] = [];
  let error: string | undefined;
  try {
    events = (await firstValueFrom(fresh.connect({ threadId, ownerId: "" }).pipe(toArray()))) as { type: string }[];
  } catch (e) {
    error = String(e);
  }
  const snapshot = events.find((e) => e.type === "MESSAGES_SNAPSHOT") as
    | { messages?: { role: string; content?: unknown }[] }
    | undefined;
  return Response.json({
    threadId,
    runsInFile: rows.runs,
    replayedEventTypes: events.map((e) => e.type),
    replayedMessages: (snapshot?.messages ?? []).map((m) => ({
      role: m.role,
      content: typeof m.content === "string" ? m.content.slice(0, 120) : m.content,
    })),
    error,
  });
}

async function route(req: Request) {
  if (new URL(req.url).pathname.endsWith("/__harness/replay")) return harnessReplay(req);
  return handler(req);
}

export { route as GET, route as POST, route as PATCH, route as DELETE };
