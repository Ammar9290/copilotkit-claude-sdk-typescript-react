/**
 * ADDED: runtime for /generative-ui/a2ui/dynamic-schema. The page's provider snippet points at
 * `runtimeUrl="/api/copilotkit-declarative-gen-ui"` with `agent="declarative-gen-ui"` and says the runtime
 * "needs no `a2ui` block" (the catalog auto-enables A2UI and injects `generate_a2ui`); the page shows no
 * runtime code ("use your own runtime URL"). So: one HttpAgent to the Claude agent server, no `a2ui` block.
 * https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/dynamic-schema#pass-the-catalog-to-the-provider
 */
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";
import { A2UI_CATALOG_AGENT_ID } from "@/lib/agents/genui-declarative";

const runtime = new CopilotRuntime({
  agents: {
    // HttpAgent typing: @ag-ui/client 1.0.2 (doc pin) vs the runtime's own: type-only, works at runtime.
    // @ts-expect-error see README §9
    [A2UI_CATALOG_AGENT_ID]: new HttpAgent({ url: `${AGENT_URL}/${A2UI_CATALOG_AGENT_ID}` }),
  },
  runner: new InMemoryAgentRunner(),
});

const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit-declarative-gen-ui" });

export { handler as GET, handler as POST };
