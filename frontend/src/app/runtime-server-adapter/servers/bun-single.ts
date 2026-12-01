/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#bun (single tab)
 * Harness glue (only): the port. The doc listens on 4000; the harness starts this file
 * on PORT=4241 (see ../../api/copilotkit-runtime-server-adapter route).
 * Run: bun bun-single.ts
 */
// #region doc
import { CopilotRuntime, createCopilotRuntimeHandler, BuiltInAgent } from "@copilotkit/runtime/v2";

const PORT = Number(process.env.PORT ?? 4000); // harness

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

// Single-route mode: one POST endpoint that dispatches via JSON envelope
const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  mode: "single-route",
  cors: true,
});

Bun.serve({ fetch: handler, port: PORT });
// #endregion doc
