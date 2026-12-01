/**
 * Nav entries for the "genui-open" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Generative UI · Open-ended",
    routes: [
      {
        path: "/generative-ui/mcp-apps",
        title: "MCP Apps",
        docPath: "/claude-sdk-typescript/generative-ui/mcp-apps",
        summary:
          "Own runtime with mcpApps.servers = public Excalidraw MCP app; the built-in MCPAppsActivityRenderer mounts the widget iframe in a plain CopilotChat.",
        status: "partial",
        statusNote:
          "Doc's fallback URL https://mcp.excalidraw.com returns 308 -> MCP client (redirect:'error') fails 'unexpected redirect', middleware drops the server silently, agent gets no Excalidraw tool. With MCP_SERVER_URL=https://mcp.excalidraw.com/mcp (route default, harness) Claude calls create_view and the Excalidraw widget renders the flowchart.",
        hasDemo: true,
        agentId: "mcp-apps",
        nestedProvider: true,
      },
      {
        path: "/generative-ui/open-generative-ui",
        title: "Open Generative UI",
        docPath: "/claude-sdk-typescript/generative-ui/open-generative-ui",
        summary:
          "Own runtime with openGenerativeUI; generateSandboxedUi streams agent-written HTML/CSS/JS into a sandboxed iframe; second tab adds host sandbox functions.",
        status: "working",
        statusNote:
          "Greeting card streams into a sandboxed iframe; sandbox-function bridge reaches the host (evaluateExpression logged). Observed the generated UI call evaluateExpression(\"76\") with a bare string, so the doc handler returned 'Unsupported characters'. Advanced page.tsx code block on the doc is malformed (unclosed JSX fused with sandbox-functions.ts).",
        hasDemo: true,
        agentId: "open-gen-ui",
        nestedProvider: true,
      },
    ],
  },
];
