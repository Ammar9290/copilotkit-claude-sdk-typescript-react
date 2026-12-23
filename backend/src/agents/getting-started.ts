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

// #region prebuilt
const CHAT_PROMPT =
  "You are a friendly assistant inside a CopilotKit prebuilt chat component. Keep replies short.";

export const AGENTS: AgentDef[] = [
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
