/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#nodejs-http (single tab)
 * Harness glue (only): the port. The doc listens on 4000; the harness starts this file
 * on PORT=4244 (see ../../api/copilotkit-runtime-server-adapter route).
 * Run: tsx node-single.ts
 */
// #region doc
import { createServer } from "node:http";
import { CopilotRuntime, BuiltInAgent } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";

const PORT = Number(process.env.PORT ?? 4000); // harness

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

const listener = createCopilotNodeListener({
  runtime,
  basePath: "/api/copilotkit",
  mode: "single-route",
  cors: true,
});

createServer(listener).listen(PORT, () => {
  console.log(`Listening at http://localhost:${PORT}/api/copilotkit`);
});
// #endregion doc
