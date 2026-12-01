/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#express (single tab)
 * Harness glue (only): the port. The doc listens on 4000; the harness starts this file
 * on PORT=4247 (see ../../api/copilotkit-runtime-server-adapter route).
 * Run: tsx express-single.ts
 */
// #region doc
import express from "express";
import { CopilotRuntime, BuiltInAgent } from "@copilotkit/runtime/v2";
import { createCopilotExpressHandler } from "@copilotkit/runtime/v2/express";

const PORT = Number(process.env.PORT ?? 4000); // harness

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

const app = express();

// Single-route: one POST endpoint that dispatches via JSON envelope
app.use(
  createCopilotExpressHandler({
    runtime,
    basePath: "/api/copilotkit",
    mode: "single-route",
    cors: true,
  }),
);

app.listen(PORT, () => {
  console.log(`Listening at http://localhost:${PORT}/api/copilotkit`);
});
// #endregion doc
