/**
 * HARNESS PROBE — not doc code.
 *
 * The useInterrupt and Governed Actions pages render interrupts with
 * `useInterrupt`, but `@ag-ui/claude-agent-sdk@0.0.6` never emits an
 * interrupt of either kind (no `on_interrupt` CUSTOM event, no
 * `RUN_FINISHED.outcome.type === "interrupt"` — grep its dist). So the doc
 * demos can't fire against a real Claude agent.
 *
 * To tell "the hook is broken" apart from "this backend never interrupts",
 * this LLM-free handler emits exactly the two interrupt shapes the useInterrupt
 * page describes, and answers the resume:
 *
 *   flow "custom"   — CUSTOM `on_interrupt` with a JSON-string value, resumed
 *                     via `forwardedProps.command.resume` (the LangGraph shape).
 *   flow "standard" — RUN_FINISHED with `outcome: { type: "interrupt",
 *                     interrupts: [...] }`, resumed via `input.resume[]`.
 *
 * It is only mounted at `/<id>-probe` agent ids and labelled as a probe in
 * the UI.
 */
import { randomUUID } from "node:crypto";
import { EventType, type RunAgentInput } from "@ag-ui/core";
import { EventEncoder } from "@ag-ui/encoder";
import type { RequestHandler } from "express";

type Flow = "custom" | "standard";

export function interruptProbe({
  flow,
  payload,
  describeResume,
}: {
  flow: Flow;
  /** The interrupt value (custom) or the Interrupt fields (standard). */
  payload: (input: RunAgentInput) => Record<string, unknown>;
  /** Text the "agent" replies after it is resumed. */
  describeResume: (resume: unknown) => string;
}): RequestHandler {
  return (req, res) => {
    const input = req.body as RunAgentInput & {
      resume?: { interruptId: string; status: string; payload?: unknown }[];
    };
    const runId = input.runId ?? randomUUID();
    const threadId = input.threadId ?? randomUUID();
    const encoder = new EventEncoder();
    const send = (event: Record<string, unknown>) =>
      res.write(encoder.encodeSSE(event as Parameters<typeof encoder.encodeSSE>[0]));

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const forwarded = (input.forwardedProps ?? {}) as {
      command?: { resume?: unknown };
    };
    const resumed =
      input.resume !== undefined
        ? input.resume
        : forwarded.command && "resume" in forwarded.command
          ? forwarded.command.resume
          : undefined;

    console.log(
      `[interrupt-probe:${flow}] run ${runId.slice(0, 8)} resume=${JSON.stringify(resumed ?? null)}`,
    );
    send({ type: EventType.RUN_STARTED, threadId, runId });

    if (resumed !== undefined) {
      const messageId = randomUUID();
      send({ type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" });
      send({
        type: EventType.TEXT_MESSAGE_CONTENT,
        messageId,
        delta: describeResume(resumed),
      });
      send({ type: EventType.TEXT_MESSAGE_END, messageId });
      send({ type: EventType.RUN_FINISHED, threadId, runId });
      res.end();
      return;
    }

    if (flow === "custom") {
      send({
        type: EventType.CUSTOM,
        name: "on_interrupt",
        value: JSON.stringify(payload(input)),
      });
      send({ type: EventType.RUN_FINISHED, threadId, runId });
    } else {
      send({
        type: EventType.RUN_FINISHED,
        threadId,
        runId,
        outcome: {
          type: "interrupt",
          interrupts: [{ id: `int-${randomUUID().slice(0, 8)}`, ...payload(input) }],
        },
      });
    }
    res.end();
  };
}
