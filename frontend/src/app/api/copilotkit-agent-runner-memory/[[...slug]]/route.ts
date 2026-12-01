/**
 * In-memory runtime for /backend/agent-runner —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner
 *
 * The doc's `MyRunner` (an `InMemoryAgentRunner` subclass) with the doc's
 * `onConcurrentRun: "supersede"` option. Deliberately NO memory limits: the doc
 * warns limits are process-global, so setting them here would re-bound every
 * other in-memory runtime in this Next process (those are checked in a
 * separate process instead — see the notes page).
 *
 * Harness glue: `basePath`, the quickstart Claude agent, and a
 * `__harness/log` path returning what MyRunner's overrides recorded.
 */
import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime, createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";

import { MyRunner, RUNNER_LOG } from "@/app/backend/agent-runner/my-runner";
import { AGENT_URL } from "@/lib/agents";

// #region doc
const runtime = new CopilotRuntime({
  // @ts-expect-error see README §9 (HttpAgent from @ag-ui/client 1.0.2 vs runtime's 1.0.5)
  agents: { default: new HttpAgent({ url: AGENT_URL }) },
  runner: new MyRunner({ onConcurrentRun: "supersede" }),
});
// #endregion doc

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-agent-runner-memory",
});

async function route(req: Request) {
  if (new URL(req.url).pathname.endsWith("/__harness/log")) return Response.json(RUNNER_LOG);
  return handler(req);
}

export { route as GET, route as POST, route as PATCH, route as DELETE };
