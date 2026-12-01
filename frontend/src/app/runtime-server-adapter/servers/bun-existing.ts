/**
 * Doc sample verbatim — https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter#bun (existing tab)
 * Harness glue (only): the port. The doc listens on 4000; the harness starts this file
 * on PORT=4242 (see ../../api/copilotkit-runtime-server-adapter route).
 * Run: bun bun-existing.ts
 */
// #region doc
import { CopilotRuntime, createCopilotRuntimeHandler, BuiltInAgent } from "@copilotkit/runtime/v2";

const PORT = Number(process.env.PORT ?? 4000); // harness

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

const copilotHandler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});

Bun.serve({
  port: PORT,
  fetch(request) {
    const url = new URL(request.url);

    // Route CopilotKit requests to the handler
    if (url.pathname.startsWith("/api/copilotkit")) {
      return copilotHandler(request);
    }

    // Your other routes
    if (url.pathname === "/health") {
      return Response.json({ status: "healthy" });
    }

    return Response.json({ status: "ok" });
  },
});
// #endregion doc
