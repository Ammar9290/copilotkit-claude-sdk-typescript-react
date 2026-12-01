/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#bun (multi tab)
 * Harness glue (only): the port. The doc listens on 4000; the harness starts this file
 * on PORT=4240 (see ../../api/copilotkit-runtime-server-adapter route).
 * Run: bun bun-multi.ts
 */
// #region doc
import { CopilotRuntime, createCopilotRuntimeHandler, BuiltInAgent } from "@copilotkit/runtime/v2";

const PORT = Number(process.env.PORT ?? 4000); // harness

// Configure the runtime with your agent(s)
const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

// Create a Fetch handler with multi-route endpoints (GET /info, POST /agent/:id/run, etc.)
const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});

// Bun natively supports Fetch handlers
Bun.serve({ fetch: handler, port: PORT });
// #endregion doc
