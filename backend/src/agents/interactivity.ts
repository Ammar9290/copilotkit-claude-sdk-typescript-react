/**
 * Agents for the "interactivity" doc group: Shared State (+ rendering-in-app,
 * streaming, agent read-only context), Human-in-the-loop (overview,
 * useInterrupt, headless, governed actions), WebMCP and Sub-agents.
 *
 * Doc code lives verbatim in `./interactivity/*` (prompts, schemas, the
 * streaming helper). What is in THIS file is the wiring each doc page refers
 * to but never publishes in full (`runAgenticLoop`, `executeBackendTool`,
 * `invokeSubAgent`), written as small as possible and marked as harness glue.
 *
 * Shared State, State Streaming and Sub-agents ride on the doc's own
 * "backend tools and state" bridge (`../claude-agent-sdk-adapter.ts`,
 * `runWithClaudeAgentSdk`). Everything else is the plain Quickstart shape.
 *
 * Note: `/shared-state/rendering-in-app` has NO agent here on purpose — the
 * doc's `<Canvas>` calls `useAgent()` with no id, i.e. the Quickstart's
 * `default` agent at `POST /`, and the demo uses exactly that.
 */
import Anthropic from "@anthropic-ai/sdk";
import { EventType, type RunAgentInput } from "@ag-ui/core";
import { EventEncoder } from "@ag-ui/encoder";
import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";

import { runWithClaudeAgentSdk } from "../claude-agent-sdk-adapter";
import type { Emit, ExecuteTool } from "../doc-gaps";
import { interruptProbe } from "./interactivity/interrupt-probe";
import {
  SET_NOTES_TOOL_SCHEMA,
  buildSharedStateReadWriteSystemPrompt,
  coercePreferences,
} from "./interactivity/shared-state-read-write-prompt";
import {
  WRITE_DOCUMENT_TOOL_SCHEMA,
  emitStreamingDocumentState,
} from "./interactivity/state-streaming-backend";
import {
  SUBAGENT_SYSTEM_BY_NAME,
  SUBAGENT_TOOL_SCHEMAS,
  SUPERVISOR_SYSTEM_PROMPT,
  type SubAgentName,
} from "./interactivity/subagents-prompts";
import type { AgentDef } from "./types";

const CLAUDE_MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-4-8";
const BASE = "You are a helpful assistant embedded in a CopilotKit app.";

/** Harness glue: the SSE preamble every doc server handler repeats. */
function openStream(req: Request, res: Response) {
  const input = req.body as RunAgentInput;
  const runId = input.runId ?? randomUUID();
  const threadId = input.threadId ?? randomUUID();
  const encoder = new EventEncoder();
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  const emit: Emit = (event) =>
    res.write(encoder.encodeSSE(event as Parameters<typeof encoder.encodeSSE>[0]));
  return { input, runId, threadId, emit };
}

// #region shared-state
/**
 * DOC GAP: /shared-state calls `runAgenticLoop(req, res, {...})` and
 * `executeBackendTool(...)` but never defines either. Minimal versions: the
 * loop is just the doc's `runWithClaudeAgentSdk` branch of the "Select the
 * Claude Agent SDK path" step; the tool executor is the doc's `set_notes`
 * branch ("Replace the notes in shared state") wrapped in a function.
 */
async function runAgenticLoop(
  req: Request,
  res: Response,
  config: {
    systemPrompt: string;
    toolSchemas: Anthropic.Tool[];
    initialState: Record<string, unknown>;
    executeTool: ExecuteTool;
  },
): Promise<void> {
  const { input, runId, threadId, emit } = openStream(req, res);
  await runWithClaudeAgentSdk({
    input,
    emit,
    runId,
    threadId,
    systemPrompt: config.systemPrompt,
    toolSchemas: config.toolSchemas,
    initialState: config.initialState,
    model: CLAUDE_MODEL,
    executeTool: config.executeTool,
  });
  res.end();
}

const executeBackendTool: ExecuteTool = async (toolName, toolInput, state) => {
  // ── doc: "Replace the notes in shared state" (verbatim) ──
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
  throw new Error(`Unknown backend tool: ${toolName}`);
};

/** The doc's `app.post("/shared-state-read-write", ...)` body, verbatim
 * except for the trailing `executeTool` (see runAgenticLoop above). */
async function sharedStateReadWrite(req: Request, res: Response): Promise<void> {
  const input = req.body as RunAgentInput;
  const incomingState =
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
    executeTool: executeBackendTool, // harness: see runAgenticLoop
  });
}
// #endregion shared-state

// #region streaming
/**
 * /shared-state/streaming. The doc's `emitStreamingDocumentState` consumes
 * RAW Anthropic stream events (`content_block_start` / `content_block_delta`
 * with `input_json_delta`), from "the streamed tool-argument handler" of a
 * direct Messages-API loop the page doesn't publish. The doc bridge
 * (`runWithClaudeAgentSdk` -> ClaudeAgentAdapter) doesn't expose raw events,
 * but it does forward the same information as AG-UI TOOL_CALL_START /
 * TOOL_CALL_ARGS. HARNESS GLUE: `tap` reshapes those two events into the raw
 * shape and hands them to the doc function unchanged.
 */
async function sharedStateStreaming(req: Request, res: Response): Promise<void> {
  const { input, runId, threadId, emit } = openStream(req, res);
  const state: { document?: string } = {
    ...((input.state as Record<string, unknown> | undefined) ?? {}),
  };
  const tracker = { toolName: null as string | null, argsJson: "", lastDocument: "" };

  const tap: Emit = (event) => {
    emit(event);
    const e = event as { type: string; toolCallName?: string; delta?: string };
    if (e.type === EventType.TOOL_CALL_START) {
      emitStreamingDocumentState(
        { type: "content_block_start", content_block: { type: "tool_use", name: e.toolCallName } },
        tracker,
        state,
        emit as (event: object) => void,
      );
    } else if (e.type === EventType.TOOL_CALL_ARGS) {
      emitStreamingDocumentState(
        { type: "content_block_delta", delta: { type: "input_json_delta", partial_json: e.delta } },
        tracker,
        state,
        emit as (event: object) => void,
      );
    }
  };

  await runWithClaudeAgentSdk({
    input,
    emit: tap,
    runId,
    threadId,
    systemPrompt:
      "You are a collaborative writing agent. Whenever the user asks for any " +
      "written piece (poem, email, story, summary...), call `write_document` " +
      "with the FULL text in `document` instead of writing it in chat. Then " +
      "reply with one short sentence.",
    toolSchemas: [WRITE_DOCUMENT_TOOL_SCHEMA],
    initialState: { document: "" },
    model: CLAUDE_MODEL,
    // Doc: "save the final value when the tool finishes".
    executeTool: async (toolName, toolInput, currentState) => {
      if (toolName !== "write_document") throw new Error(`Unknown tool ${toolName}`);
      const document = String(toolInput.document ?? "");
      return {
        resultText: JSON.stringify({ status: "ok", chars: document.length }),
        state: { ...currentState, document },
      };
    },
  });
  res.end();
}
// #endregion streaming

// #region subagents
/**
 * DOC GAP: /multi-agent/subagents describes, but doesn't publish, the run-loop
 * code that runs a sub-agent and records the delegation. Minimal version on
 * the doc bridge: `executeTool` emits a `running` entry, makes one Messages
 * API call with the role's prompt (as the doc describes), and returns the
 * finished entry as `state` -> the bridge emits STATE_SNAPSHOT. Entries carry
 * a stable `id` and are merged by it (the page's warning).
 */
type Delegation = {
  id: string;
  sub_agent: SubAgentName;
  task: string;
  status: "running" | "completed" | "failed";
  result: string;
};

let anthropic: Anthropic | null = null;
async function invokeSubAgent(systemPrompt: string, task: string): Promise<string> {
  anthropic ??= new Anthropic();
  const response = await anthropic.messages.create({
    model: process.env.CLAUDE_SUBAGENT_MODEL ?? CLAUDE_MODEL,
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: task }],
  });
  const text = response.content
    .filter((c): c is Anthropic.TextBlock => c.type === "text")
    .map((c) => c.text)
    .join("")
    .trim();
  if (!text) throw new Error("sub-agent returned empty text");
  return text;
}

function mergeById(list: Delegation[], entry: Delegation): Delegation[] {
  const i = list.findIndex((d) => d.id === entry.id);
  return i === -1 ? [...list, entry] : list.map((d, j) => (j === i ? entry : d));
}

const executeSubagentTool: ExecuteTool = async (toolName, args, state, emit) => {
  if (!(toolName in SUBAGENT_SYSTEM_BY_NAME)) throw new Error(`Unknown tool ${toolName}`);
  const subAgent = toolName as SubAgentName;
  const previous = (Array.isArray(state.delegations) ? state.delegations : []) as Delegation[];
  const entry: Delegation = {
    id: randomUUID(),
    sub_agent: subAgent,
    task: String(args.task ?? ""),
    status: "running",
    result: "",
  };
  emit({
    type: EventType.STATE_SNAPSHOT,
    snapshot: { ...state, delegations: mergeById(previous, entry) },
  });
  let resultText: string;
  try {
    entry.result = await invokeSubAgent(SUBAGENT_SYSTEM_BY_NAME[subAgent], entry.task);
    entry.status = "completed";
    resultText = JSON.stringify({ status: "completed", result: entry.result });
  } catch (err) {
    console.error(`[subagents] ${subAgent} failed`, err);
    entry.status = "failed";
    entry.result = `sub-agent call failed: ${err instanceof Error ? err.constructor.name : "error"}`;
    resultText = JSON.stringify({ status: "failed", error: entry.result });
  }
  return { resultText, state: { ...state, delegations: mergeById(previous, entry) } };
};
// #endregion subagents

// #region hitl-prompts
/** HARNESS: none of the HITL pages publish a backend prompt for this
 * framework (useInterrupt's `backend-tool-call` region is "missing"), so these
 * are ours — they only tell the model when to call the frontend tool. */
const HITL_IN_CHAT_PROMPT =
  `${BASE} When the user wants to book, schedule or set up a call or meeting, ` +
  "call the `book_call` tool with a short topic and the attendee. Do not ask " +
  "the user for a time yourself — the tool shows a picker. After the tool " +
  "returns, confirm the chosen time in one sentence, or acknowledge the cancel.";

const SCHEDULE_MEETING_PROMPT =
  `${BASE} When the user wants to book or schedule a meeting or call, call the ` +
  "`schedule_meeting` tool with a short topic and the attendee. Never pick a " +
  "time yourself. After it returns, confirm the chosen time (or the cancel) in one sentence.";

const GOVERNED_ACTIONS_PROMPT =
  `${BASE} You cannot send emails, update records or call write APIs directly. ` +
  "Before ANY such side effect, call `approve_governed_action` with an envelope: " +
  "id (a short random id), summary (one line), tool (e.g. 'send_email'), " +
  "reference ('policy:outbound-email' for email), verdict 'require_approval', and " +
  "arguments (the exact action arguments, e.g. {to, subject, body}). If the result " +
  "has approved: true, reply that the email was sent (this demo simulates delivery). " +
  "Otherwise reply that you did not send it.";
// #endregion hitl-prompts

export const AGENTS: AgentDef[] = [
  {
    id: "shared-state-read-write",
    doc: "shared-state",
    handler: (req, res) => void sharedStateReadWrite(req, res),
  },
  {
    id: "shared-state-streaming",
    doc: "shared-state/streaming",
    handler: (req, res) => void sharedStateStreaming(req, res),
  },
  {
    id: "readonly-state-agent-context",
    doc: "shared-state/agent-readonly",
    // Plain shape: ClaudeAgentAdapter 0.0.6 already appends `input.context`
    // to the system prompt (buildStateContextAddendum) — see the notes page.
    systemPrompt: BASE,
  },
  { id: "hitl-in-chat", doc: "human-in-the-loop", systemPrompt: HITL_IN_CHAT_PROMPT },
  {
    id: "gen-ui-interrupt",
    doc: "human-in-the-loop/useInterrupt",
    systemPrompt: SCHEDULE_MEETING_PROMPT,
  },
  {
    id: "gen-ui-interrupt-probe",
    doc: "human-in-the-loop/useInterrupt (harness probe)",
    handler: interruptProbe({
      flow: "custom",
      payload: () => ({
        topic: "Intro call (probe)",
        attendee: "Alice from Sales",
        slots: [
          { label: "Tomorrow 10:00 AM", iso: "2026-11-21T10:00:00-08:00" },
          { label: "Monday 3:30 PM", iso: "2026-11-23T15:30:00-08:00" },
        ],
      }),
      describeResume: (resume) => `Probe resumed with: ${JSON.stringify(resume)}`,
    }),
  },
  {
    id: "interrupt-headless",
    doc: "human-in-the-loop/headless",
    systemPrompt: SCHEDULE_MEETING_PROMPT,
  },
  {
    id: "governed-actions",
    doc: "human-in-the-loop/governed-actions",
    systemPrompt: GOVERNED_ACTIONS_PROMPT,
  },
  {
    id: "governed-actions-probe",
    doc: "human-in-the-loop/governed-actions (harness probe)",
    handler: interruptProbe({
      flow: "standard",
      payload: () => ({
        reason: "governed_action",
        message: "Approve this outbound email?",
        metadata: {
          action: {
            id: "probe-email-1",
            summary: "Send an email to alice@example.com",
            tool: "send_email",
            reference: "policy:outbound-email",
            verdict: "require_approval",
            arguments: {
              to: "alice@example.com",
              subject: "Q4 numbers",
              body: "Hi Alice, attached are the Q4 numbers.",
            },
          },
        },
      }),
      describeResume: (resume) => `Probe resumed with: ${JSON.stringify(resume)}`,
    }),
  },
  {
    id: "webmcp",
    doc: "webmcp",
    systemPrompt:
      `${BASE} Use the searchOrders tool to answer questions about the user's orders.`,
  },
  {
    id: "subagents",
    doc: "multi-agent/subagents",
    systemPrompt: SUPERVISOR_SYSTEM_PROMPT,
    backendTools: {
      toolSchemas: SUBAGENT_TOOL_SCHEMAS as Anthropic.Tool[],
      executeTool: executeSubagentTool,
      initialState: { delegations: [] },
    },
  },
];
