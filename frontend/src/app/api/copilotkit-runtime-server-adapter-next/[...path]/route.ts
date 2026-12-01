/**
 * Doc sample — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#nextjs-app-router
 * (Multi-route tab, whose filename is `app/api/copilotkit/[...path]/route.ts` — a REQUIRED catch-all).
 * Harness glue: mounted under this page's own folder name, so `basePath` differs.
 */
// #region doc
import { CopilotRuntime, createCopilotRuntimeHandler, BuiltInAgent } from "@copilotkit/runtime/v2";

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-runtime-server-adapter-next", // doc: "/api/copilotkit"
});

// Export every method used by the multi-route Runtime.
export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
// #endregion doc
