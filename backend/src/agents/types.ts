/**
 * One entry per agent the harness serves. `agent-server.ts` mounts each at
 * `POST /<id>`; the frontend's runtime reaches it as `${AGENT_URL}/<id>`.
 *
 * Pick ONE of the three shapes:
 *
 *   1. plain     — `systemPrompt` (+ optional `adapterOptions`). Served exactly
 *                  like the Quickstart's minimal server: a `ClaudeAgentAdapter`
 *                  with `tools: []`. Frontend tools, HITL, useComponent, A2UI
 *                  injection etc. all ride on this, because the adapter turns
 *                  `input.tools` into its own MCP server.
 *   2. backend   — `backendTools` set. Served through the doc's
 *                  `runWithClaudeAgentSdk` (`../claude-agent-sdk-adapter.ts`),
 *                  i.e. the "Backend tools and state" path, which emits
 *                  STATE_SNAPSHOT after each tool result that returns `state`.
 *   3. custom    — `handler` set. A raw Express handler, for doc pages whose
 *                  sample is a different server shape altogether.
 */
import type { ClaudeAgentAdapter } from "@ag-ui/claude-agent-sdk";
import type Anthropic from "@anthropic-ai/sdk";
import type { RequestHandler } from "express";

import type { ExecuteTool } from "../doc-gaps";

type AdapterConfig = ConstructorParameters<typeof ClaudeAgentAdapter>[0];

export interface AgentDef {
  /** Express path + runtime agent name. kebab-case, unique across all groups. */
  id: string;
  /** Doc page this agent backs, for the /agents roster. */
  doc: string;
  systemPrompt?: string;
  /** Extra ClaudeAgentAdapter options for shape 1 (merged over the defaults). */
  adapterOptions?: Partial<AdapterConfig>;
  backendTools?: {
    toolSchemas: Anthropic.Tool[];
    executeTool: ExecuteTool;
    initialState?: Record<string, unknown>;
  };
  handler?: RequestHandler;
}
