/**
 * Agents for the "threads-streams" doc group. Owned by that group alone - other groups
 * add their own file; nobody edits another group's file.
 *
 *  - `frontend-tools`  — /frontend-tools. Plain ClaudeAgentAdapter. The doc says
 *    the published adapter registers each browser tool on its own in-process MCP
 *    server (`mcp__ag_ui__<name>`), so nothing tool-specific lives here.
 *  - `threads-agent`   — every Threads / AG-UI Streams route. Served ONLY by the
 *    Intelligence runtime at `/api/copilotkit-threads` (never the shared one),
 *    so its conversations are the ones Intelligence records and lists.
 *
 * `buildTools` below is the doc's "Forward browser tools to Claude" sample,
 * verbatim. The doc's own demo server uses it to call the Anthropic Messages
 * API directly; that server is not published, so here the function is only
 * compiled (and shown on the notes page) — the live demo runs through the
 * adapter, which the same doc step says needs no conversion.
 */
import type { RunAgentInput } from "@ag-ui/core";
import type Anthropic from "@anthropic-ai/sdk";

import type { AgentDef } from "./types";

// #region build-tools
function buildTools(tools: RunAgentInput["tools"]): Anthropic.Tool[] {
  if (!tools || tools.length === 0) return [];

  return tools.map((tool) => {
    let inputSchema: Anthropic.Tool.InputSchema = {
      type: "object",
      properties: {},
    };
    if (tool.parameters) {
      try {
        const parsed =
          typeof tool.parameters === "string"
            ? JSON.parse(tool.parameters)
            : tool.parameters;
        inputSchema = parsed as Anthropic.Tool.InputSchema;
      } catch (parseErr) {
        // Don't silently swap in an empty schema — Claude will then accept
        // any input shape, which compounds whatever caller bug produced
        // the malformed JSON. Warn loudly so the tool definition gets
        // fixed instead of being papered over.
        const message =
          parseErr instanceof Error ? parseErr.message : String(parseErr);
        console.warn(
          `[agent_server] failed to parse tool.parameters for ${tool.name}; using empty schema. error=${message}`,
        );
      }
    }
    return {
      name: tool.name,
      description: tool.description ?? "",
      input_schema: inputSchema,
    };
  });
}
// #endregion build-tools

// Harness glue: keep the doc function referenced so it is type-checked and
// not tree-shaken as dead code by linters.
export const __docBuildTools = buildTools;

export const AGENTS: AgentDef[] = [
  {
    id: "frontend-tools",
    doc: "frontend-tools",
    systemPrompt:
      "You are a helpful assistant embedded in a CopilotKit app. When the user asks to change the page background, call the change_background tool with a CSS background value (prefer gradients), then confirm briefly.",
  },
  {
    id: "threads-agent",
    doc: "AG-UI-Streams / headless-threads / copilot-threads-drawer / threads-lifecycle / server-side-runs",
    systemPrompt:
      "You are a helpful assistant embedded in a CopilotKit app. Keep answers short (one to three sentences). If the user tells you a fact (a name, a number, a codeword), remember it for later in the conversation.",
  },
];
