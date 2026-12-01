import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";
import { HASHBROWN_AGENT_ID } from "@/lib/agents/genui-declarative";

/**
 * Dedicated runtime for the Hashbrown route, at the basePath the doc's
 * `page.tsx` publishes (`runtimeUrl="/api/copilotkit-declarative-hashbrown"`).
 *
 * As with the JSON Render route: the showcase's `createClaudeHttpAgent` is
 * unpublished (README §9.7), so `HttpAgent` stands in.
 */
const runtime = new CopilotRuntime({
  agents: {
    // HttpAgent typing: @ag-ui/client 1.0.2 (doc pin) vs 1.0.5 (runtime) — type-only, works at runtime.
    // @ts-expect-error see README §9
    [HASHBROWN_AGENT_ID]: new HttpAgent({
      url: `${AGENT_URL}/${HASHBROWN_AGENT_ID}`,
    }),
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-declarative-hashbrown",
});

// Multi-route mode under [[...slug]]: the v2 provider calls `<runtimeUrl>/info` first.
export { handler as GET, handler as POST };
