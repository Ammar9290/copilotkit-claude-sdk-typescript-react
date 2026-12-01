/**
 * Doc sample — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#nextjs-app-router
 * (Single-route tab). The doc titles this file `app/api/copilotkit/[[...slug]]/route.ts`
 * while its own comment and callout say no catch-all is needed; kept at the doc's filename.
 * Harness glue: `basePath`.
 */
// #region doc
import { CopilotRuntime, createCopilotRuntimeHandler, BuiltInAgent } from "@copilotkit/runtime/v2";

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

// Single-route: only POST needed, no catch-all [...path] required
const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-runtime-server-adapter-next-single", // doc: "/api/copilotkit"
  mode: "single-route",
});

export { handler as POST };
// #endregion doc
