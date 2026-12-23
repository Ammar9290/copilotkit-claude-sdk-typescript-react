/**
 * The Quickstart's agent server — "Expose Claude Agent SDK over AG-UI".
 * https://docs.copilotkit.ai/claude-sdk-typescript/quickstart
 *
 * The `#region quickstart` block is the doc's `src/agent-server.ts` verbatim:
 * one ClaudeAgentAdapter answering `POST /`, plus `GET /health`. The runtime's
 * `default` agent points here.
 *
 * Everything after it is harness: each doc route gets its own agent mounted at
 * `POST /<id>` (see `agents/index.ts`), so routes don't share a system prompt
 * or tool set. Those mounts reuse the exact same request/stream handling as the
 * doc block — or, for agents with backend tools, the doc's
 * `runWithClaudeAgentSdk` bridge.
 */
// #region quickstart
import express from "express";
import { randomUUID } from "node:crypto";
import { EventType, type RunAgentInput } from "@ag-ui/core";
import { EventEncoder } from "@ag-ui/encoder";
import { ClaudeAgentAdapter } from "@ag-ui/claude-agent-sdk";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));

const agent = new ClaudeAgentAdapter({
  agentId: "claude-sdk-typescript",
  model: process.env.CLAUDE_MODEL ?? "claude-opus-4-8",
  systemPrompt: "You are a helpful assistant embedded in a CopilotKit app.",
  tools: [],
  permissionMode: "dontAsk",
  maxTurns: 10,
});

app.post("/", (req, res) => {
  const input = req.body as RunAgentInput;
  const runId = input.runId ?? randomUUID();
  const threadId = input.threadId ?? randomUUID();
  const encoder = new EventEncoder();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  agent.run({ ...input, runId, threadId }).subscribe({
    next: (event) => res.write(encoder.encodeSSE(event)),
    error: (error) => {
      const message = error instanceof Error ? error.message : String(error);
      res.write(
        encoder.encodeSSE({
          type: EventType.RUN_ERROR,
          runId,
          threadId,
          message,
        }),
      );
      res.end();
    },
    complete: () => res.end(),
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
// #endregion quickstart

// ── Harness: one mount per doc route ───────────────────────────────────────
import { ALL_AGENTS } from "./agents";
import { runWithClaudeAgentSdk } from "./claude-agent-sdk-adapter";
import type { Emit } from "./doc-gaps";

const MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-4-8";

const seen = new Set<string>();
for (const def of ALL_AGENTS) {
  if (seen.has(def.id) || def.id === "") {
    throw new Error(`Duplicate or empty agent id "${def.id}" in agents/*.ts`);
  }
  seen.add(def.id);
  // HARNESS (owner decision 2026-12-23): CI runs every agent on Haiku to cut cost (ci/write-env.sh), except the
  // A2UI agents, which get A2UI_MODEL (the docs' default claude-opus-4-8 in CI). Not doc code.
  const DEF_MODEL = /a2ui|^declarative-gen-ui$/.test(def.id) ? (process.env.A2UI_MODEL ?? MODEL) : MODEL;

  if (def.handler) {
    app.post(`/${def.id}`, def.handler);
    continue;
  }

  if (def.backendTools) {
    const { toolSchemas, executeTool, initialState = {} } = def.backendTools;
    app.post(`/${def.id}`, async (req, res) => {
      const input = req.body as RunAgentInput;
      const runId = input.runId ?? randomUUID();
      const threadId = input.threadId ?? randomUUID();
      const encoder = new EventEncoder();
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      const emit: Emit = (event) =>
        res.write(encoder.encodeSSE(event as Parameters<typeof encoder.encodeSSE>[0]));
      await runWithClaudeAgentSdk({
        input,
        emit,
        runId,
        threadId,
        systemPrompt: def.systemPrompt ?? "You are a helpful assistant embedded in a CopilotKit app.",
        toolSchemas,
        initialState,
        model: DEF_MODEL,
        executeTool,
      });
      res.end();
    });
    continue;
  }

  const routeAgent = new ClaudeAgentAdapter({
    agentId: def.id,
    model: DEF_MODEL,
    systemPrompt: def.systemPrompt ?? "You are a helpful assistant embedded in a CopilotKit app.",
    tools: [],
    permissionMode: "dontAsk",
    maxTurns: 10,
    ...def.adapterOptions,
  });

  // Same handling as the doc's `POST /` above.
  app.post(`/${def.id}`, (req, res) => {
    const input = req.body as RunAgentInput;
    const runId = input.runId ?? randomUUID();
    const threadId = input.threadId ?? randomUUID();
    const encoder = new EventEncoder();
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    routeAgent.run({ ...input, runId, threadId }).subscribe({
      next: (event) => res.write(encoder.encodeSSE(event)),
      error: (error) => {
        const message = error instanceof Error ? error.message : String(error);
        res.write(encoder.encodeSSE({ type: EventType.RUN_ERROR, runId, threadId, message }));
        res.end();
      },
      complete: () => res.end(),
    });
  });
}

app.get("/agents", (_req, res) => {
  res.json({
    model: MODEL,
    agents: [
      { id: "(root) default", doc: "quickstart" },
      ...ALL_AGENTS.map((a) => ({
        id: a.id,
        doc: a.doc,
        kind: a.handler ? "custom" : a.backendTools ? "backend-tools" : "plain",
      })),
    ],
  });
});

// #region listen
const port = Number(process.env.AGENT_PORT ?? 8000);
app.listen(port, () => {
  console.log(`Claude Agent SDK listening on http://localhost:${port}`);
  console.log(`  model:  ${MODEL}`);
  console.log(`  agents: default at / + ${ALL_AGENTS.length} mounted at /<agent-id>`);
});
// #endregion listen
