/**
 * Agents for the "getting-started" doc group. Owned by that group alone - other groups
 * add their own file; nobody edits another group's file.
 *
 * The Quickstart itself needs nothing here: its agent is the doc's own
 * `POST /` server in `agent-server.ts` (`#region quickstart`), reached by the
 * runtime as `default`.
 *
 * Every other agent is "plain" (the Quickstart's minimal ClaudeAgentAdapter
 * with `tools: []`), one per page so conversations don't bleed between demos.
 * Ids follow the doc samples where the doc names one (`agentic_chat`,
 * `prebuilt-sidebar`, `prebuilt-popup`).
 */
import type { AgentDef } from "./types";

// #region build-with-agents
/**
 * Build with agents — the MCP Docs Server.
 * https://docs.copilotkit.ai/claude-sdk-typescript/build-with-agents#mcp-docs-server
 *
 * The page registers `https://mcp.copilotkit.ai/mcp` with a coding agent
 * (Cursor, Claude Code, Codex ...). The Claude Agent SDK is the engine under
 * Claude Code, so the same registration is expressible as an SDK
 * `mcpServers` entry. That makes the page's own acceptance test runnable here:
 * ask the agent to call `search-docs` and check it returns documentation.
 *
 * Harness glue: `allowedTools` pre-approves the remote tools, because the
 * Quickstart's `permissionMode: "dontAsk"` refuses any tool not listed.
 * The adapter appends its own frontend-tool names to this list.
 */
const COPILOTKIT_MCP = "copilotkit-mcp"; // the name the doc's `claude mcp add` uses

const buildWithAgents: AgentDef = {
  id: "build-with-agents",
  doc: "build-with-agents",
  systemPrompt:
    "You are a coding assistant for developers building with CopilotKit. " +
    "When asked about CopilotKit APIs, look them up with the CopilotKit MCP tools " +
    "(search-docs for documentation, search-code for source) instead of answering from memory. " +
    "Summarise what the results say in a few short bullets and name the doc pages they came from.",
  adapterOptions: {
    mcpServers: {
      [COPILOTKIT_MCP]: { type: "http", url: "https://mcp.copilotkit.ai/mcp" },
    },
    allowedTools: [
      `mcp__${COPILOTKIT_MCP}__search-docs`,
      `mcp__${COPILOTKIT_MCP}__search-code`,
      `mcp__${COPILOTKIT_MCP}__search-ag-ui-docs`,
      `mcp__${COPILOTKIT_MCP}__search-ag-ui-code`,
    ],
  },
};
// #endregion build-with-agents

// #region prebuilt
const CHAT_PROMPT =
  "You are a friendly assistant inside a CopilotKit prebuilt chat component. Keep replies short.";

export const AGENTS: AgentDef[] = [
  buildWithAgents,
  // /prebuilt-components/chat — the doc's `agent="agentic_chat"`.
  { id: "agentic_chat", doc: "prebuilt-components/chat", systemPrompt: CHAT_PROMPT },
  // /prebuilt-components/sidebar — the doc's `agent="prebuilt-sidebar"`.
  { id: "prebuilt-sidebar", doc: "prebuilt-components/sidebar", systemPrompt: CHAT_PROMPT },
  // /prebuilt-components/popup — the doc's `agent="prebuilt-popup"`.
  { id: "prebuilt-popup", doc: "prebuilt-components/popup", systemPrompt: CHAT_PROMPT },
  // /prebuilt-components/chat-controls — the doc names no agent (it uses the
  // provider's); harness picks a page-scoped id.
  { id: "chat-controls", doc: "prebuilt-components/chat-controls", systemPrompt: CHAT_PROMPT },
];
// #endregion prebuilt
