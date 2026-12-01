/**
 * Harness glue for the "backend-runtime" group's custom-handler agents.
 *
 * The doc pages in this group are about the *runtime* (header forwarding,
 * auth, message trimming, AgentCore), so their agents are probes: they report
 * what actually arrived over the wire. Two shapes:
 *
 *  - `sseHandler(fn)` — a deterministic agent: `fn` returns the reply text, and
 *    the handler streams a minimal, valid AG-UI run around it (no model call,
 *    so the probe is instant and its output exact).
 *  - `streamAdapter(...)` — the same request/stream handling as the
 *    Quickstart's `POST /` in agent-server.ts, with optional extra events
 *    injected right after RUN_STARTED.
 */
import { randomUUID } from "node:crypto";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import { EventEncoder } from "@ag-ui/encoder";
import type { ClaudeAgentAdapter } from "@ag-ui/claude-agent-sdk";
import type { Request, RequestHandler, Response } from "express";

function openSse(res: Response) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
}

/** A deterministic AG-UI agent whose reply is computed from the request. */
export function sseHandler(
  reply: (input: RunAgentInput, req: Request) => string | Promise<string>,
): RequestHandler {
  return async (req, res) => {
    const input = req.body as RunAgentInput;
    const runId = input.runId ?? randomUUID();
    const threadId = input.threadId ?? randomUUID();
    const encoder = new EventEncoder();
    openSse(res);
    const write = (e: BaseEvent) => res.write(encoder.encodeSSE(e as never));
    write({ type: EventType.RUN_STARTED, threadId, runId } as BaseEvent);
    try {
      const text = await reply(input, req);
      const messageId = randomUUID();
      write({ type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" } as BaseEvent);
      write({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: text } as BaseEvent);
      write({ type: EventType.TEXT_MESSAGE_END, messageId } as BaseEvent);
      write({ type: EventType.RUN_FINISHED, threadId, runId } as BaseEvent);
    } catch (error) {
      write({
        type: EventType.RUN_ERROR,
        message: error instanceof Error ? error.message : String(error),
      } as BaseEvent);
    }
    res.end();
  };
}

/** Quickstart-style streaming of a ClaudeAgentAdapter run, plus injected events. */
export function streamAdapter(
  agent: ClaudeAgentAdapter,
  req: Request,
  res: Response,
  opts: { input?: RunAgentInput; afterStart?: BaseEvent[]; mergeState?: Record<string, unknown> } = {},
) {
  const input = opts.input ?? (req.body as RunAgentInput);
  const runId = input.runId ?? randomUUID();
  const threadId = input.threadId ?? randomUUID();
  const encoder = new EventEncoder();
  openSse(res);
  agent.run({ ...input, runId, threadId }).subscribe({
    next: (event) => {
      // The adapter emits its own STATE_SNAPSHOT right after RUN_STARTED, which
      // would replace any injected snapshot, so extra state is merged into it.
      if (opts.mergeState && event.type === EventType.STATE_SNAPSHOT) {
        const e = event as typeof event & { snapshot?: Record<string, unknown> };
        e.snapshot = { ...(e.snapshot ?? {}), ...opts.mergeState };
      }
      res.write(encoder.encodeSSE(event));
      if (event.type === EventType.RUN_STARTED) {
        for (const extra of opts.afterStart ?? []) res.write(encoder.encodeSSE(extra as never));
      }
    },
    error: (error) => {
      const message = error instanceof Error ? error.message : String(error);
      res.write(encoder.encodeSSE({ type: EventType.RUN_ERROR, runId, threadId, message }));
      res.end();
    },
    complete: () => res.end(),
  });
}
