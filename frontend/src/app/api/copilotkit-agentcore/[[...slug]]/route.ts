/**
 * Runtime for /deploy/agentcore —
 * https://docs.copilotkit.ai/claude-sdk-typescript/deploy/agentcore#set-up-copilotkit-runtime
 *
 * The doc's route verbatim (HttpAgent → AgentCore `/invocations` with a
 * server-held Bearer token, `AgentCoreRunner`, GET + POST only).
 *
 * NOT TESTABLE LOCALLY: a real AgentCore Runtime. Harness glue instead:
 *  - when `AGENTCORE_ENDPOINT_URL` is unset, `my_agent` points at the backend's
 *    `agentcore-invocations` stand-in, which enforces the Bearer token the way
 *    AgentCore does (401 `Missing Authentication Token` otherwise);
 *  - when `AGENTCORE_ACCESS_TOKEN` is unset, the stand-in's local token is used;
 *  - `my_agent_unset_token` keeps the doc's interpolation with an UNSET env var,
 *    i.e. `Bearer undefined`, reproducing the doc's Troubleshooting 401;
 *  - `basePath` is this route's path.
 */
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";
import { AgentCoreRunner } from "../agent-core-runner";

import { AGENT_URL } from "@/lib/agents";

// harness: local stand-ins for the two env vars (see header)
process.env.AGENTCORE_ENDPOINT_URL ??= `${AGENT_URL}/agentcore-invocations`;
process.env.AGENTCORE_ACCESS_TOKEN ??= "local-agentcore-token";

// #region doc
// README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs the runtime's 1.0.5 — type-only.
// @ts-expect-error see above
const runtime = new CopilotRuntime({
  agents: {
    my_agent: new HttpAgent({
      url: process.env.AGENTCORE_ENDPOINT_URL!, // your /invocations URL
      headers: {
        Authorization: `Bearer ${process.env.AGENTCORE_ACCESS_TOKEN}`,
      },
    }),
    // harness: the Troubleshooting case — token env var never set
    my_agent_unset_token: new HttpAgent({
      url: process.env.AGENTCORE_ENDPOINT_URL!,
      headers: { Authorization: `Bearer ${process.env.AGENTCORE_UNSET_TOKEN_FOR_DEMO}` },
    }),
  },
  runner: new AgentCoreRunner(),
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-agentcore",
});

export const GET = handler;
export const POST = handler;
// #endregion doc
// `InMemoryAgentRunner` is imported by the doc's route but unused there too.
void InMemoryAgentRunner;
