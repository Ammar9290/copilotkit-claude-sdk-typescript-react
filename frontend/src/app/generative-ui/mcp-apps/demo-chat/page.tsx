"use client";

import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

/**
 * MCP Apps — the doc's demo page. The runtime at /api/copilotkit-mcp-apps
 * carries `mcpApps.servers` (Excalidraw); the nested provider auto-registers
 * `MCPAppsActivityRenderer`, so there is no frontend renderer code at all.
 *
 * Harness deltas: `h-screen` → `h-full` so the chat fits under the DemoFrame
 * bar, and `Chat` (never published beyond "renders
 * `<CopilotChat agentId="mcp-apps" />` and adds suggestion pills") is the bare
 * chat without pills.
 */
function Chat() {
  return <CopilotChat agentId="mcp-apps" />;
}

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/mcp-apps" subtitle="agent: mcp-apps · runtime: /api/copilotkit-mcp-apps · server: mcp.excalidraw.com">
      <McpAppsDemo />
    </DemoFrame>
  );
}

function McpAppsDemo() {
  // #region doc
  // No `renderActivityMessages`, no `useRenderActivityMessage` — the
  // CopilotKitProvider auto-registers the built-in `MCPAppsActivityRenderer`
  // for the "mcp-apps" activity type. A plain <CopilotChat /> is enough.
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-mcp-apps" agent="mcp-apps">
      <div className="flex justify-center items-center h-full w-full">
        <div className="h-full w-full max-w-4xl">
          <Chat />
        </div>
      </div>
    </CopilotKit>
  );
  // #endregion doc
}
