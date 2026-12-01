/**
 * Runtime for /generative-ui/a2ui, setup B — "Enable on the runtime without a
 * catalog". The `new CopilotRuntime({...})` call is the doc's sample; only the
 * agent (`myAgent` in the doc) is filled in, as harness glue.
 * https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui#enable-on-the-runtime-without-a-catalog
 */
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";
import { A2UI_INJECT_AGENT_ID } from "@/lib/agents/genui-declarative";

// Harness glue: the doc's `myAgent` is the Claude Agent SDK agent over AG-UI.
const myAgent = new HttpAgent({ url: `${AGENT_URL}/${A2UI_INJECT_AGENT_ID}` });

// #region doc
const runtime = new CopilotRuntime({
  // HttpAgent typing: @ag-ui/client 1.0.2 (doc pin) vs 1.0.5 (runtime) — type-only, works at runtime.
  // @ts-expect-error see README §9
  agents: { [A2UI_INJECT_AGENT_ID]: myAgent },
  a2ui: { injectA2UITool: true },
  runner: new InMemoryAgentRunner(),
});
// #endregion doc

const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit-a2ui-inject" });

export { handler as GET, handler as POST };
