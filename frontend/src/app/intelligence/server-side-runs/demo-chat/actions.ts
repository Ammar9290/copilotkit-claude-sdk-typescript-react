"use server";

/**
 * Server actions for /intelligence/server-side-runs. Each one calls the doc's
 * `runAgentInThread` against the SAME Intelligence runtime the browser demos
 * use (`components/threads-streams/threads-runtime.ts`), so a run started
 * here shows up in the user's thread list and replays when they open it.
 */
import { randomUUID } from "node:crypto";
import {
  PlatformRequestError,
  ThreadRunError,
  runAgentInThread,
} from "@copilotkit/runtime/v2";

import {
  THREADS_AGENT_ID,
  assistant,
  runtime,
} from "@/components/threads-streams/threads-runtime";

/** Harness glue: the same demo identity the browser sends as `x-user-id`. */
const userId = process.env.NEXT_PUBLIC_DEMO_USER_ID ?? "harness-local";

export interface ServerRunResult {
  ok: boolean;
  threadId: string;
  stopped?: boolean;
  newMessages?: { role: string; content: string }[];
  streamedChars?: number;
  error?: string;
}

function describe(err: unknown): string {
  if (err instanceof ThreadRunError) return `ThreadRunError reason=${err.reason}${err.code ? ` code=${err.code}` : ""}: ${err.message}`;
  if (err instanceof PlatformRequestError) return `PlatformRequestError status=${(err as { status?: number }).status}: ${err.message}`;
  return `${(err as Error)?.name ?? "Error"}: ${(err as Error)?.message ?? String(err)}`;
}

function flatten(messages: { role: string; content?: unknown }[]) {
  return messages.map((m) => ({
    role: m.role,
    content: typeof m.content === "string" ? m.content : JSON.stringify(m.content ?? ""),
  }));
}

/** Doc "Run an agent in a thread" + "Show a run in progress" (subscriber). */
export async function runScheduledSummary(existingThreadId?: string): Promise<ServerRunResult> {
  const threadId = existingThreadId || randomUUID();
  let streamedChars = 0;
  try {
    // #region doc
    const { newMessages, stopped } = await runAgentInThread({
      runtime,
      // @ts-expect-error HttpAgent 1.0.2 vs runtime 1.0.5 typing, see README §9
      agent: assistant.clone(),
      agentId: THREADS_AGENT_ID, // doc: "assistant"
      threadId,
      userId,
      messages: [
        { id: randomUUID(), role: "user", content: "Summarize what changed today" },
      ],
      signal: AbortSignal.timeout(5 * 60_000),
      subscriber: {
        onTextMessageContentEvent: ({ event }) => {
          streamedChars += event.delta.length; // doc: process.stdout.write(event.delta)
        },
      },
    });
    // #endregion doc
    return { ok: true, threadId, stopped, newMessages: flatten(newMessages), streamedChars };
  } catch (err) {
    return { ok: false, threadId, error: describe(err), streamedChars };
  }
}

/** Doc "Build the conversation yourself": messages as a function of history. */
export async function runWithHistoryFunction(threadId: string): Promise<ServerRunResult & { historyLength?: number }> {
  let historyLength = -1;
  const request = { id: randomUUID(), role: "user" as const, content: "In one sentence: what have we talked about in this thread so far?" };
  try {
    const { newMessages, stopped } = await runAgentInThread({
      runtime,
      // @ts-expect-error HttpAgent 1.0.2 vs runtime 1.0.5 typing, see README §9
      agent: assistant.clone(),
      agentId: THREADS_AGENT_ID,
      threadId,
      userId,
      // Keep the last ten messages, then add this run's request.
      messages: (history) => {
        historyLength = history.length;
        return [...history.slice(-10), request];
      },
    });
    return { ok: true, threadId, stopped, newMessages: flatten(newMessages), historyLength };
  } catch (err) {
    return { ok: false, threadId, error: describe(err), historyLength };
  }
}

/** Doc "Stop a run": an AbortSignal that fires mid-run → `stopped: true`. */
export async function runAndAbort(): Promise<ServerRunResult> {
  const threadId = randomUUID();
  try {
    const { newMessages, stopped } = await runAgentInThread({
      runtime,
      // @ts-expect-error HttpAgent 1.0.2 vs runtime 1.0.5 typing, see README §9
      agent: assistant.clone(),
      agentId: THREADS_AGENT_ID,
      threadId,
      userId,
      messages: [{ id: randomUUID(), role: "user", content: "Write a 600-word essay about lighthouses." }],
      signal: AbortSignal.timeout(4_000),
      stopTimeoutMs: 15_000,
    });
    return { ok: true, threadId, stopped, newMessages: flatten(newMessages) };
  } catch (err) {
    return { ok: false, threadId, error: describe(err) };
  }
}

/** Doc "Handle a busy thread": two runs on one thread at once → one rejects. */
export async function runTwiceConcurrently(): Promise<{ a: ServerRunResult; b: ServerRunResult }> {
  const threadId = randomUUID();
  const one = () =>
    runAgentInThread({
      runtime,
      // @ts-expect-error HttpAgent 1.0.2 vs runtime 1.0.5 typing, see README §9
      agent: assistant.clone(),
      agentId: THREADS_AGENT_ID,
      threadId,
      userId,
      messages: [{ id: randomUUID(), role: "user", content: "Say hello in five words." }],
    }).then(
      (r) => ({ ok: true, threadId, stopped: r.stopped, newMessages: flatten(r.newMessages) }),
      (err) => ({ ok: false, threadId, error: describe(err) }),
    );
  const [a, b] = await Promise.all([one(), one()]);
  return { a, b };
}
