/**
 * Agents for the "genui-declarative" doc group. Owned by that group alone - other groups
 * add their own file; nobody edits another group's file.
 *
 * All four pages ride on plain ClaudeAgentAdapter agents (shape 1): the
 * declarative UI either arrives through a tool the RUNTIME injects into the
 * run (`render_ui` for Components and surfaces, `render_a2ui` for A2UI) —
 * which the adapter turns into its own MCP server — or the model simply
 * answers with a JSON object the frontend parses (JSON Render, Hashbrown).
 * None of these pages publishes backend code for the Claude SDK, so nothing
 * here is doc code beyond the system prompts noted below.
 */
import type { AgentDef } from "./types";
import { BYOC_HASHBROWN_SYSTEM_PROMPT } from "./genui-declarative/hashbrown-prompt";
import { BYOC_JSON_RENDER_SYSTEM_PROMPT } from "./genui-declarative/json-render-prompt";
import type Anthropic from "@anthropic-ai/sdk";
import type { ExecuteTool } from "../doc-gaps";
import {
  A2UI_FIXED_SYSTEM_PROMPT,
  buildDisplayFlightOperations,
  DISPLAY_FLIGHT_TOOL_SCHEMA,
} from "./genui-declarative/a2ui-fixed-prompt";

// ── /generative-ui/a2ui/fixed-schema (added 2026-12-23) ─────────────────────
// The page's "Execute the tool and return A2UI operations" block, verbatim inside the harness's
// `executeTool` signature (the page shows it as the body of its own `executeBackendTool`).
// https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/fixed-schema#return-render-operations-from-the-tool
const a2uiFixedExecuteTool: ExecuteTool = async (toolName, toolInput) => {
  // #region doc-execute
  if (toolName === "display_flight") {
    const origin = typeof toolInput.origin === "string" ? toolInput.origin : "";
    const destination =
      typeof toolInput.destination === "string" ? toolInput.destination : "";
    const airline =
      typeof toolInput.airline === "string" ? toolInput.airline : "";
    const price = typeof toolInput.price === "string" ? toolInput.price : "";
    const ops = buildDisplayFlightOperations({
      origin,
      destination,
      airline,
      price,
    });
    return {
      resultText: JSON.stringify(ops),
      state: null,
    };
  }
  // #endregion doc-execute
  throw new Error(`Unknown tool ${toolName}`); // ADDED: the page's block falls through to other tools
};

/** The system prompt from the Components page's route.ts (TanStack agent), verbatim. */
const COMPONENTS_SYSTEM_PROMPT =
  "You are a helpful assistant. When a visual answer helps, render it with generative UI.";

const A2UI_SYSTEM_PROMPT =
  "You are a helpful assistant embedded in a CopilotKit app. When a visual answer helps (cards, dashboards, tables, lists), draw it with the A2UI render tool you were given instead of describing it in text.";

export const AGENTS: AgentDef[] = [
  // /generative-ui/components — "Already have CopilotKit running? Do step 3
  // only": the Claude agent behind a runtime with no generative-UI option.
  { id: "gen-ui-components", doc: "generative-ui/components", systemPrompt: COMPONENTS_SYSTEM_PROMPT },

  // /generative-ui/a2ui — setup A (catalog on the provider) and setup B
  // (`a2ui: { injectA2UITool: true }` on the runtime, no catalog).
  { id: "declarative-gen-ui", doc: "generative-ui/a2ui, generative-ui/a2ui/dynamic-schema", systemPrompt: A2UI_SYSTEM_PROMPT },
  { id: "a2ui-runtime-inject", doc: "generative-ui/a2ui", systemPrompt: A2UI_SYSTEM_PROMPT },
  // /generative-ui/a2ui/fixed-schema — the page's endpoint `app.post("/a2ui-fixed-schema", ...)` with
  // `systemPrompt: A2UI_FIXED_SYSTEM_PROMPT`, `toolSchemas: [DISPLAY_FLIGHT_TOOL_SCHEMA]`, `initialState: {}`,
  // served by agent-server.ts's backend-tools path (the page's runWithClaudeAgentSdk + buildBackendToolServer).
  {
    id: "a2ui-fixed-schema",
    doc: "generative-ui/a2ui/fixed-schema",
    systemPrompt: A2UI_FIXED_SYSTEM_PROMPT,
    backendTools: {
      toolSchemas: [DISPLAY_FLIGHT_TOOL_SCHEMA] as Anthropic.Tool[],
      executeTool: a2uiFixedExecuteTool,
      initialState: {},
    },
  },

  // /generative-ui/json-render and /generative-ui/hashbrown — ids are the doc
  // demos' own; prompts are the CopilotKit showcase's (the doc pages only say
  // "the agent emits one JSON object").
  { id: "byoc_json_render", doc: "generative-ui/json-render", systemPrompt: BYOC_JSON_RENDER_SYSTEM_PROMPT },
  {
    id: "declarative-hashbrown-demo",
    doc: "generative-ui/hashbrown",
    systemPrompt: BYOC_HASHBROWN_SYSTEM_PROMPT,
  },
];
