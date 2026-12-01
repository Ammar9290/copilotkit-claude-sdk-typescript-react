/**
 * Runtime for /backend/message-history "Trim inside the runtime" —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/message-history#trim-inside-the-runtime
 *
 * The doc's route verbatim, except (harness glue): the HttpAgent points at the
 * `message-history-probe` agent (which replies with how many messages it
 * received), the import path reaches the route folder's `trim-history.ts`, and
 * the handler/basePath lines the doc omits are added.
 */
import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime, createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";

import { lastTurnOnly, TrimHistoryMiddleware } from "@/app/backend/message-history/trim-history";
import { AGENT_URL } from "@/lib/agents";

// #region doc
const agent = new HttpAgent({ url: `${AGENT_URL}/message-history-probe` });
agent.use(new TrimHistoryMiddleware(lastTurnOnly));

const runtime = new CopilotRuntime({
  // @ts-expect-error see README §9 (HttpAgent from @ag-ui/client 1.0.2 vs runtime's 1.0.5)
  agents: { default: agent },
});
// #endregion doc

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-message-history",
});

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
