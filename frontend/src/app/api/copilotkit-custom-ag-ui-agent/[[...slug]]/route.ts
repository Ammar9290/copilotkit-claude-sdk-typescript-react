/**
 * Runtime for /backend/custom-ag-ui-agent —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-ag-ui-agent
 *
 * The doc's "Register it in the runtime" route, with the page's other agents
 * added to the same map:
 *   default            EchoAgent (doc)
 *   support            SupportAgent WITH the doc's `clone` override
 *   support-no-clone   the same agent minus `clone` (doc's failure symptom)
 *   remote             "Remote agents: use HttpAgent" → the Claude agent server
 *
 * Harness glue: `basePath`; `fakeSupportClient` (the doc leaves the client
 * abstract); `AGENT_URL` falls back to the Quickstart's localhost:8000.
 */
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";

import { EchoAgent } from "@/app/backend/custom-ag-ui-agent/echo-agent";
import { SupportAgent, type SupportClient } from "@/app/backend/custom-ag-ui-agent/support-agent";
import { SupportAgentWithoutClone } from "@/app/backend/custom-ag-ui-agent/support-agent-no-clone";
import { AGENT_URL } from "@/lib/agents";

/** Harness: a stand-in for "an API client" held in a constructor field. */
const fakeSupportClient: SupportClient = {
  answer: async (question) => `Support desk answer to "${question}": try turning it off and on again.`,
};

// #region doc
// DOC DISCREPANCY (README §9): agents built on @ag-ui/client 1.0.2 (the doc pin) are not
// assignable to the runtime's own @ag-ui/client 1.0.5 types. Type-only; runs fine.
// @ts-expect-error see above
const runtime = new CopilotRuntime({
  agents: {
    default: new EchoAgent(),
    support: new SupportAgent(fakeSupportClient),
    "support-no-clone": new SupportAgentWithoutClone(fakeSupportClient),
    remote: new HttpAgent({ url: process.env.AGENT_URL ?? AGENT_URL }),
  },
  runner: new InMemoryAgentRunner(),
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-custom-ag-ui-agent",
});

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
// #endregion doc
