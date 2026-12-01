/**
 * Agents for the "intelligence" doc group (Intelligence · Get started,
 * Automatic Learning, Trajectories, Analytics, Hosting). Owned by that group
 * alone.
 *
 * ONE agent serves every Intelligence demo, on purpose: the Intelligence-mode
 * runtime (`frontend/src/app/api/copilotkit-intelligence/[[...slug]]/route.ts`)
 * opens a realtime thread channel per agent it advertises, so it registers as
 * few as possible.
 *
 * It is a plain Quickstart-shaped agent (`ClaudeAgentAdapter`, `tools: []`).
 * The Intelligence docs never change the agent: memory tools (`save_memory`,
 * `recall_memory`, `forget_memory`) are attached by the runtime per run through
 * `@ag-ui/mcp-middleware` and arrive in `input.tools`, which the adapter turns
 * into its own MCP server — the same path frontend tools take.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/memories#agent-tools-over-mcp
 */
import type { AgentDef } from "./types";

export const AGENTS: AgentDef[] = [
  {
    id: "intelligence-agent",
    doc: "intelligence/quickstart, intelligence/memories, learning, intelligence/capture-interactions",
    // Harness glue: the docs give no prompt. This one only nudges the model to
    // use the memory tools the runtime attaches when the user asks it to
    // remember / recall something.
    systemPrompt: [
      "You are a helpful assistant embedded in a CopilotKit app connected to CopilotKit Intelligence.",
      "If tools named save_memory, recall_memory or forget_memory are available (possibly with a prefix),",
      "use save_memory when the user asks you to remember a fact or preference about them (kind: operational",
      "for preferences, topical for facts, episodic for events), and recall_memory before answering questions",
      "about the user's preferences. Keep replies short.",
    ].join(" "),
  },
];
