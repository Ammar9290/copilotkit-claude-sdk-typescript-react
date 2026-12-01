/**
 * Runtime for /backend/custom-agent —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-agent
 *
 * The doc's Quick Start runtime (`InMemoryAgentRunner`,
 * `createCopilotRuntimeHandler`) with every factory-mode sample registered
 * under its own key (see ../../../backend/custom-agent/agents.ts) instead of a
 * single `default`. Harness glue: the agents map, `basePath`, and the Next
 * verb exports (the doc's `export default handler` is not a Next route).
 */
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";

import { CUSTOM_AGENTS } from "@/app/backend/custom-agent/agents";

// #region runtime
const runtime = new CopilotRuntime({
  agents: { default: CUSTOM_AGENTS["aisdk-quickstart"], ...CUSTOM_AGENTS },
  runner: new InMemoryAgentRunner(),
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-custom-agent",
});
// #endregion runtime

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
