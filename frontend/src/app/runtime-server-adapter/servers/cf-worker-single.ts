/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#cloudflare-workers (single tab)
 * There is no wrangler/workerd here; ./cf-worker-local.ts serves this module's `fetch`
 * from Node (harness glue) — the Worker code itself is unchanged.
 */
// #region doc
import { CopilotRuntime, createCopilotRuntimeHandler, BuiltInAgent } from "@copilotkit/runtime/v2";

export interface Env {
  OPENAI_API_KEY: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const runtime = new CopilotRuntime({
      agents: {
        default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
      },
    });

    // Single-route: one POST endpoint with JSON envelope dispatch
    const handler = createCopilotRuntimeHandler({
      runtime,
      basePath: "/api/copilotkit",
      mode: "single-route",
      cors: true,
    });

    return handler(request);
  },
};
// #endregion doc
