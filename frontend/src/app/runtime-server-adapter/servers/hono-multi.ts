/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#hono (multi tab)
 * Harness glue (only): the port. The doc listens on 4000; the harness starts this file
 * on PORT=4249 (see ../../api/copilotkit-runtime-server-adapter route).
 * Run: tsx hono-multi.ts
 */
// #region doc
import { serve } from "@hono/node-server";
import { CopilotRuntime, BuiltInAgent } from "@copilotkit/runtime/v2";
import { createCopilotHonoHandler } from "@copilotkit/runtime/v2/hono";

const PORT = Number(process.env.PORT ?? 4000); // harness

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

// Returns a Hono app with CopilotKit routes mounted at basePath
const endpoint = createCopilotHonoHandler({
  runtime,
  basePath: "/api/copilotkit",
});

// Serve the Hono app directly
serve({ fetch: endpoint.fetch, port: PORT }, () => {
  console.log(`Listening at http://localhost:${PORT}/api/copilotkit`);
});
// #endregion doc
