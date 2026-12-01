/**
 * Single-route runtime for /backend/runtime-endpoints —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/runtime-endpoints#single-route-mode
 *
 * The doc's `mode: "single-route"` handler, mounted (as the doc says) at ONE
 * exact path exporting only `POST`. It dispatches the JSON envelope
 * `{ method, params, body }`. The multi-route half of the page is exercised
 * against the shared `/api/copilotkit` runtime instead.
 *
 * Harness glue: the agent is the Quickstart's Claude agent (not the doc's
 * Express + BuiltInAgent sample), and `basePath` is this route's path.
 */
import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime, createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";

// #region single-route
const runtime = new CopilotRuntime({
  // @ts-expect-error see README §9 (HttpAgent from @ag-ui/client 1.0.2 vs runtime's 1.0.5)
  agents: { default: new HttpAgent({ url: AGENT_URL }) },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-runtime-endpoints",
  mode: "single-route",
});

export { handler as POST };
// #endregion single-route
