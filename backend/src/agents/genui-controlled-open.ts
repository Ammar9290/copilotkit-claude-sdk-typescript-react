/**
 * Agents for the "genui-controlled-open" doc group. Owned by that group alone - other groups
 * add their own file; nobody edits another group's file.
 *
 *   gen-ui-tool-based      /generative-ui/tool-based        plain (frontend tool via useComponent)
 *   tool-rendering         /generative-ui/tool-rendering    backend tools through the doc bridge
 *   state-rendering        /generative-ui/state-rendering   custom: the doc's route + set_notes
 *   mcp-apps               /generative-ui/mcp-apps          plain (MCP tools arrive via runtime middleware)
 *   open-gen-ui(-advanced) /generative-ui/open-generative-ui plain (generateSandboxedUi arrives as a frontend tool)
 */
import { randomUUID } from "node:crypto";
import type { RunAgentInput } from "@ag-ui/core";
import { EventEncoder } from "@ag-ui/encoder";
import type Anthropic from "@anthropic-ai/sdk";
import type { Request, Response } from "express";

import { runWithClaudeAgentSdk } from "../claude-agent-sdk-adapter";
import type { Emit, ExecuteTool } from "../doc-gaps";
import {
  GET_STOCK_PRICE_TOOL,
  ROLL_D20_TOOL,
  SEARCH_FLIGHTS_TOOL,
  getStockPrice,
  rollD20,
  searchFlights,
} from "./genui-controlled-open/harness-tools";
import {
  SET_NOTES_TOOL_SCHEMA,
  buildSharedStateReadWriteSystemPrompt,
  coercePreferences,
} from "./genui-controlled-open/shared-state-read-write-prompt";
import { GET_WEATHER_TOOL, getWeather } from "./genui-controlled-open/weather-tool-backend";
import type { AgentDef } from "./types";

const MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-4-8";

// #region tool-rendering
// HARNESS GLUE: the doc publishes `GET_WEATHER_TOOL` + `getWeather()` and the
// bridge, but not the `executeTool` that joins them. This is the minimal one.
const toolRenderingExecuteTool: ExecuteTool = async (name, args) => {
  switch (name) {
    case "get_weather":
      return { resultText: JSON.stringify(getWeather(String(args.location ?? ""))) };
    case "search_flights":
      return {
        resultText: JSON.stringify(
          searchFlights(String(args.origin ?? ""), String(args.destination ?? "")),
        ),
      };
    case "get_stock_price":
      return { resultText: JSON.stringify(getStockPrice(String(args.ticker ?? ""))) };
    case "roll_d20":
      return { resultText: JSON.stringify(rollD20()) };
    default:
      throw new Error(`Unknown tool ${name}`);
  }
};
// #endregion tool-rendering

// #region state-rendering
/**
 * The doc's `executeBackendTool` branch for `set_notes`, verbatim inside a
 * function signature the doc never shows (it calls
 * `executeBackendTool(toolName, toolInput, currentState, toolEmit, ...)`).
 */
async function executeBackendTool(
  toolName: string,
  toolInput: Record<string, unknown>,
  state: Record<string, unknown>,
): Promise<{ resultText: string; state?: Record<string, unknown> }> {
  // ── doc ──
  if (toolName === "set_notes") {
    const notes = Array.isArray(toolInput.notes)
      ? (toolInput.notes as unknown[]).filter(
          (note): note is string => typeof note === "string",
        )
      : [];
    return {
      resultText: JSON.stringify({ status: "ok", count: notes.length }),
      state: { ...state, notes },
    };
  }
  // ── end doc ──
  throw new Error(`Unknown tool ${toolName}`);
}

/**
 * DOC GAP: the doc's route calls `runAgenticLoop(req, res, config)`, which no
 * page defines. Its body here is the doc's own `shouldUseClaudeAgentSdk`
 * branch (SSE headers + `runWithClaudeAgentSdk` + `res.end()`); the
 * direct-Messages-API fallback the doc mentions is unpublished, so it is not
 * implemented — this demo sends no frontend tools, so the SDK path is the one
 * taken anyway.
 */
async function runAgenticLoop(
  req: Request,
  res: Response,
  config: {
    systemPrompt: string;
    toolSchemas: Anthropic.Tool[];
    initialState: Record<string, unknown>;
  },
): Promise<void> {
  const input = req.body as RunAgentInput;
  const runId = input.runId ?? randomUUID();
  const threadId = input.threadId ?? randomUUID();
  const encoder = new EventEncoder();
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  const emit: Emit = (event) =>
    res.write(encoder.encodeSSE(event as Parameters<typeof encoder.encodeSSE>[0]));
  const state = config.initialState;
  await runWithClaudeAgentSdk({
    input,
    emit,
    runId,
    threadId,
    systemPrompt: config.systemPrompt,
    toolSchemas: config.toolSchemas,
    initialState: state,
    model: MODEL,
    executeTool: (toolName, toolInput, currentState) =>
      executeBackendTool(toolName, toolInput, currentState),
  });
  res.end();
}

// The doc's route handler, verbatim apart from the function wrapper (the doc
// registers it with `app.post("/shared-state-read-write", ...)`; here the
// harness mounts it at `/state-rendering`).
async function sharedStateReadWriteHandler(req: Request, res: Response): Promise<void> {
  const input = req.body as RunAgentInput;
  const incomingState =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ((input as any).state as Record<string, unknown> | undefined) ?? {};
  const prefs = coercePreferences(incomingState.preferences);
  const notes = Array.isArray(incomingState.notes)
    ? (incomingState.notes as unknown[]).filter(
        (n): n is string => typeof n === "string",
      )
    : [];
  await runAgenticLoop(req, res, {
    systemPrompt: buildSharedStateReadWriteSystemPrompt(prefs),
    toolSchemas: [SET_NOTES_TOOL_SCHEMA] as Anthropic.Tool[],
    initialState: { preferences: prefs, notes },
  });
}
// #endregion state-rendering

export const AGENTS: AgentDef[] = [
  {
    id: "gen-ui-tool-based",
    doc: "generative-ui/tool-based",
    systemPrompt:
      "You are a helpful assistant embedded in a CopilotKit app. When the user asks " +
      "for a chart or a visual comparison of numbers, call the render_bar_chart tool " +
      "with a title, a short description and the data, then add one short sentence.",
  },
  {
    id: "tool-rendering",
    doc: "generative-ui/tool-rendering",
    systemPrompt:
      "You are a helpful travel and utility assistant. Use your tools whenever they " +
      "apply: get_weather for weather, search_flights for flights, get_stock_price " +
      "for stock quotes, roll_d20 for dice. Call several tools in a row when the user " +
      "asks for several things. After the tools return, reply in one or two sentences.",
    backendTools: {
      toolSchemas: [GET_WEATHER_TOOL, SEARCH_FLIGHTS_TOOL, GET_STOCK_PRICE_TOOL, ROLL_D20_TOOL],
      executeTool: toolRenderingExecuteTool,
    },
  },
  {
    id: "state-rendering",
    doc: "generative-ui/state-rendering",
    handler: (req, res, next) => {
      sharedStateReadWriteHandler(req, res).catch(next);
    },
  },
  {
    id: "mcp-apps",
    doc: "generative-ui/mcp-apps",
    systemPrompt:
      "You are a helpful assistant with access to Excalidraw tools that render an " +
      "interactive whiteboard in the chat. When the user asks you to draw, sketch or " +
      "diagram something, use the Excalidraw tools. Keep text replies short.",
  },
  {
    id: "open-gen-ui",
    doc: "generative-ui/open-generative-ui",
    systemPrompt:
      "You are a helpful assistant that builds small interactive UIs. When the user " +
      "asks for any visual, card, widget, chart or app, call the generateSandboxedUi " +
      "tool to generate it. Keep text replies to one sentence.",
  },
  {
    id: "open-gen-ui-advanced",
    doc: "generative-ui/open-generative-ui",
    systemPrompt:
      "You are a helpful assistant that builds small interactive UIs. When the user " +
      "asks for any visual, widget or app, call the generateSandboxedUi tool. The " +
      "generated UI can call host functions with " +
      "`await Websandbox.connection.remote.<name>(args)`; use the sandbox functions " +
      "listed in your context whenever they fit. Keep text replies to one sentence.",
  },
];
