/**
 * Nav entries for the "getting-started" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Getting Started",
    routes: [
      {
        path: "/quickstart",
        title: "Quickstart",
        docPath: "/claude-sdk-typescript/quickstart",
        summary:
          "The doc's Express + ClaudeAgentAdapter server on :8000, the runtime route registering it as `default`, the root provider, and the doc's `<main><CopilotSidebar /></main>` page.",
        status: "working",
        statusNote:
          "Chat works end to end. Doc drift: the install command fails with ERESOLVE (unpinned @ag-ui/claude-agent-sdk → 0.0.9 needs claude-agent-sdk 0.3.306; 0.0.6 used), HttpAgent from the pinned @ag-ui/client 1.0.2 fails type-checking against runtime 1.89, and adapter 0.0.6 triggers [ag-ui][enforce] console warnings.",
        hasDemo: true,
        agentId: "default",
      },
      {
        path: "/build-with-agents",
        title: "Build with agents",
        docPath: "/claude-sdk-typescript/build-with-agents",
        summary:
          "The CopilotKit MCP docs server (https://mcp.copilotkit.ai/mcp) wired into a Claude Agent SDK agent as an mcpServers entry, answering the page's own search-docs acceptance prompt. Skills install checked from the CLI.",
        status: "working",
        statusNote:
          "Editor-specific setup tabs are not runnable here; the MCP server and `npx skills add` were exercised (skills install takes ~275 s on Windows and installs 9 skills, not the 2 the page describes).",
        hasDemo: true,
        agentId: "build-with-agents",
      },
    ],
  },
  {
    title: "Chat · Prebuilt Components",
    routes: [
      {
        path: "/prebuilt-components/chat",
        title: "CopilotChat",
        docPath: "/claude-sdk-typescript/prebuilt-components/chat",
        summary:
          "Inline <CopilotChat agentId=\"agentic_chat\"> under its own <CopilotKit>, with the showcase's starter suggestions.",
        status: "working",
        hasDemo: true,
        agentId: "agentic_chat",
        nestedProvider: true,
      },
      {
        path: "/prebuilt-components/sidebar",
        title: "CopilotSidebar",
        docPath: "/claude-sdk-typescript/prebuilt-components/sidebar",
        summary:
          "<CopilotSidebar agentId=\"prebuilt-sidebar\" defaultOpen> docked beside the showcase's MainContent, pushing it aside when open.",
        status: "working",
        hasDemo: true,
        agentId: "prebuilt-sidebar",
        nestedProvider: true,
      },
      {
        path: "/prebuilt-components/popup",
        title: "CopilotPopup",
        docPath: "/claude-sdk-typescript/prebuilt-components/popup",
        summary:
          "<CopilotPopup agentId=\"prebuilt-popup\" defaultOpen> with a custom input placeholder, floating over the page.",
        status: "working",
        hasDemo: true,
        agentId: "prebuilt-popup",
        nestedProvider: true,
      },
      {
        path: "/prebuilt-components/chat-controls",
        title: "Open, close, and feedback",
        docPath: "/claude-sdk-typescript/prebuilt-components/chat-controls",
        summary:
          "Controlled open/onOpenChange sidebar, setModalOpen from useCopilotChatConfiguration outside a popup, and onThumbsUp/onThumbsDown on the assistant-message slot.",
        status: "partial",
        statusNote:
          "Working: controlled open/onOpenChange (chatOpen true/false both ways), thumbs up/down reach the handlers with message.id, setModalOpen/isModalOpen open/close/toggle the popup from outside. Not as documented: OpenChatButton renders a button even with no chat-config provider (CopilotKit itself provides one, so the null guard never fires), and <CopilotPopup defaultOpen={false}> inside <CopilotChatConfigurationProvider isModalDefaultOpen={false}> mounts open.",
        hasDemo: true,
        agentId: "chat-controls",
      },
    ],
  },
];
