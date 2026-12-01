/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#express (existing tab)
 * Harness glue (only): the port. The doc listens on 4000; the harness starts this file
 * on PORT=4248 (see ../../api/copilotkit-runtime-server-adapter route).
 * Run: tsx express-existing.ts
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

// Your existing routes
app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/health", (req, res) => {
  res.json({ status: "healthy" });
});

// Mount CopilotKit alongside your existing routes
app.use(
  createCopilotExpressHandler({
    runtime,
    basePath: "/api/copilotkit",
    cors: true,
  }),
);

app.listen(PORT, () => {
  console.log(`Listening at http://localhost:${PORT}`);
});
// #endregion doc
