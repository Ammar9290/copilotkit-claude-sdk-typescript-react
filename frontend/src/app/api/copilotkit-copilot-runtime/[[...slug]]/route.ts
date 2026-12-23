/**
 * Runtime for /backend/copilot-runtime —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/copilot-runtime
 *
 * Starts from the doc's "Setting up the runtime" route file verbatim
 * (`InMemoryAgentRunner`, `createCopilotRuntimeHandler`, 4 verbs) and fills
 * the `agents` map with the doc's own later samples:
 *   - `default`  — "The default agent": `BuiltInAgent({ model: "openai:gpt-6-luna" })`
 *   - `my_agent` — "Which name identifies an agent": `HttpAgent` at http://localhost:8000/
 *                  (the Quickstart's Claude Agent SDK server)
 *   - `header-echo` — harness probe for "Forwarding request headers to your agent";
 *                  its HttpAgent sets a server-side Authorization to test
 *                  "Server-configured headers win".
 * plus the doc's `forwardHeaders` policy sample.
 *
 * Harness glue: `basePath` is this route's own path, not `/api/copilotkit`.
 */
import { HttpAgent } from "@ag-ui/client";
import {
  BuiltInAgent,
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";

// #region runtime
// DOC DISCREPANCY (README §9): agents built on @ag-ui/client 1.0.2 (the doc pin) are not
// assignable to the runtime's own @ag-ui/client 1.0.5 types. Type-only; runs fine.
// @ts-expect-error see above
const runtime = new CopilotRuntime({
  agents: {
    // Frontend components use this agent unless given another agentId.
    default: new BuiltInAgent({ model: "openai:gpt-6-luna" }),
    // `my_agent` is the key — the one string the frontend may ask for.
    my_agent: new HttpAgent({ url: `${AGENT_URL}/` }), // CHANGED: doc "http://localhost:8000/"; harness agent server port via AGENT_URL (QA-RULES §4)
    // Harness probe: echoes the headers that reached the agent.
    "header-echo": new HttpAgent({
      url: `${AGENT_URL}/backend-runtime-header-echo`,
      headers: { Authorization: "Bearer <service-token>" },
    }),
  },
  runner: new InMemoryAgentRunner(),
  forwardHeaders: {
    // Strip additional headers on top of the default denylist:
    deny: ["x-internal-debug"],
    denyPrefixes: ["x-acme-"],
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-copilot-runtime",
});

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
// #endregion runtime
