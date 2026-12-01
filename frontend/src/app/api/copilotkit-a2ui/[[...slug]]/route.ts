/**
 * Runtime for /generative-ui/a2ui, setup A — "Pass a catalog on the provider".
 * https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui#pass-a-catalog-on-the-provider-recommended
 *
 * The point of that setup is what is ABSENT here: no `a2ui` block. The
 * provider's `a2ui={{ catalog }}` is supposed to enable A2UI and inject the
 * render tool on its own. Own endpoint so nothing else on the shared runtime
 * changes that outcome.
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
    // HttpAgent typing: @ag-ui/client 1.0.2 (doc pin) vs 1.0.5 (runtime) — type-only, works at runtime.
    // @ts-expect-error see README §9
    [A2UI_CATALOG_AGENT_ID]: new HttpAgent({ url: `${AGENT_URL}/${A2UI_CATALOG_AGENT_ID}` }),
  },
  runner: new InMemoryAgentRunner(),
});

const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit-a2ui" });

export { handler as GET, handler as POST };
