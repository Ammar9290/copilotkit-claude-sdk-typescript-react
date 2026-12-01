/**
 * Dedicated runtime for /generative-ui/mcp-apps, at the basePath the doc's
 * demo page points at (`runtimeUrl="/api/copilotkit-mcp-apps"`).
 *
 * The `new CopilotRuntime({...})` block is the doc's
 * `src/app/api/copilotkit-mcp-apps/route.ts` sample verbatim. The doc never
 * shows how `agents` is built (its `// @ts-ignore -- see main route.ts` points
 * at a file it doesn't publish), so `agents` below is harness glue: one
 * `HttpAgent` for the `mcp-apps` agent on the Claude Agent SDK server.
 *
 * Mounted at `[[...slug]]` (multi-route) like the shared runtime, because the
 * client also calls `/info` and the MCP-app proxy sub-paths.
 */
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";

// HARNESS GLUE — the doc's `agents` is never defined on the page.
const agents = {
  "mcp-apps": new HttpAgent({ url: `${AGENT_URL}/mcp-apps` }),
};

// HARNESS GLUE — equivalent to putting MCP_SERVER_URL in .env. The doc's
// literal fallback below (`https://mcp.excalidraw.com`, no path) answers MCP
// POSTs with a 308 redirect to /mcp, which the MCP client refuses
// ("TypeError: fetch failed — cause: unexpected redirect"), so the middleware
// logs "MCP tool discovery failed", drops the server, and the agent never sees
// an Excalidraw tool (verified 2026-11-20). `/mcp` is the URL the doc's own
// Intelligence sample uses. Set HARNESS_MCP_USE_DOC_DEFAULT=1 to reproduce.
if (!process.env.MCP_SERVER_URL && !process.env.HARNESS_MCP_USE_DOC_DEFAULT) {
  process.env.MCP_SERVER_URL = "https://mcp.excalidraw.com/mcp";
}

// #region doc
// The `mcpApps.servers` config is all you need server-side. The runtime
// auto-applies the MCP Apps middleware to every registered agent: on each
// MCP tool call it fetches the associated UI resource and emits an
// `activity` event that the built-in `MCPAppsActivityRenderer` renders
// inline in the chat.
const runtime = new CopilotRuntime({
  // @ts-ignore -- see main route.ts
  agents,
  mcpApps: {
    servers: [
      {
        type: "http",
        url: process.env.MCP_SERVER_URL || "https://mcp.excalidraw.com",
        // Always pin a stable `serverId`. Without it CopilotKit hashes the
        // URL, and a URL change silently breaks restoration of persisted
        // MCP Apps in prior conversation threads.
        serverId: "excalidraw",
      },
    ],
  },
});
// #endregion doc

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-mcp-apps",
});

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
