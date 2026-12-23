/**
 * Runtime for /generative-ui/a2ui/fixed-schema: the page's "Turn off tool injection on the runtime" block.
 * https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/fixed-schema#turn-off-tool-injection-on-the-runtime
 *
 * The page's file is `app/api/copilotkit/route.ts`; here it gets its own endpoint (CHANGED) so the `a2ui`
 * block does not change the shared runtime the other pages use. `agent` (not shown on the page) is the
 * Claude agent server's `POST /a2ui-fixed-schema`, the page's endpoint.
 */
import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime, createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";

// ADDED: the page's `agent`, never defined on the page.
const agent = new HttpAgent({ url: `${AGENT_URL}/a2ui-fixed-schema` });

// #region doc
const runtime = new CopilotRuntime({
  // HttpAgent typing: @ag-ui/client 1.0.2 (doc pin) vs the runtime's own: type-only, works at runtime.
  // @ts-expect-error see README §9
  agents: { "a2ui-fixed-schema": agent },
  a2ui: { injectA2UITool: false, agents: ["a2ui-fixed-schema"] },
});
// #endregion doc

const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit-a2ui-fixed-schema" });

export { handler as GET, handler as POST };
