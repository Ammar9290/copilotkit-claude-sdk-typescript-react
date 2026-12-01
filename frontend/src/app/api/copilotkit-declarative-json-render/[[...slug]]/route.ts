import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";
import { JSON_RENDER_AGENT_ID } from "@/lib/agents/genui-declarative";

/**
 * Dedicated runtime for the JSON Render route, at the basePath the doc demo's
 * `page.tsx` points at.
 *
 * Taken from the CopilotKit showcase's claude-sdk-typescript route, with one
 * substitution: the showcase builds its agent with `createClaudeHttpAgent`,
 * which no doc page publishes (README §9.7), so this uses `HttpAgent` like
 * every other runtime in the repo. Kept separate from /api/copilotkit so the
 * JSON-only system prompt cannot leak into other demos — the showcase's
 * stated reason too.
 */
const runtime = new CopilotRuntime({
  agents: {
    // HttpAgent typing: @ag-ui/client 1.0.2 (doc pin) vs 1.0.5 (runtime) — type-only, works at runtime.
    // @ts-expect-error see README §9
    [JSON_RENDER_AGENT_ID]: new HttpAgent({
      url: `${AGENT_URL}/${JSON_RENDER_AGENT_ID}`,
    }),
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-declarative-json-render",
});

// Multi-route mode under [[...slug]]: the v2 provider calls `<runtimeUrl>/info` first.
export { handler as GET, handler as POST };
