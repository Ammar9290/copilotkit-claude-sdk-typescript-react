"use client";

import { CopilotChat, useThreads } from "@copilotkit/react-core/v2";
import { useState, useTransition } from "react";

import { DemoFrame } from "@/components/demo-frame";
import {
  THREADS_AGENT_ID,
  ThreadsProvider,
} from "@/components/threads-streams/threads-provider";

import {
  runAndAbort,
  runScheduledSummary,
  runTwiceConcurrently,
  runWithHistoryFunction,
} from "./actions";

/**
 * Buttons that start runs on the SERVER (server actions → runAgentInThread),
 * then a thread list + chat so you can open the thread and see the run was
 * stored "where the user will find it". No browser is attached to the runs.
 */
function Demo() {
  const { threads } = useThreads({ agentId: THREADS_AGENT_ID });
  const [threadId, setThreadId] = useState<string | undefined>();
  const [result, setResult] = useState<string>("");
  const [pending, start] = useTransition();

  const run = (label: string, fn: () => Promise<unknown>) =>
    start(async () => {
      setResult(`${label}: running…`);
      const r = await fn();
      setResult(`${label}:\n${JSON.stringify(r, null, 2)}`);
      const id = (r as { threadId?: string }).threadId;
      if (id && label !== "abort") setThreadId(id);
    });

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-[26rem_1fr]">
      <aside className="min-h-0 space-y-4 overflow-y-auto border-r border-slate-200 p-4 text-sm dark:border-slate-800">
        <div className="flex flex-wrap gap-2">
          <button data-testid="run-new" disabled={pending} className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-white disabled:opacity-40" onClick={() => run("new thread", () => runScheduledSummary())}>
            Server run → new thread
          </button>
          <button data-testid="run-history" disabled={pending || !threadId} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600" onClick={() => threadId && run("history fn", () => runWithHistoryFunction(threadId))}>
            Continue selected (history fn)
          </button>
          <button data-testid="run-abort" disabled={pending} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600" onClick={() => run("abort", () => runAndAbort())}>
            Run + abort after 4s
          </button>
          <button data-testid="run-busy" disabled={pending} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600" onClick={() => run("busy", () => runTwiceConcurrently())}>
            Two runs, one thread
          </button>
        </div>
        <pre data-testid="server-run-result" className="max-h-80 overflow-auto whitespace-pre-wrap rounded bg-slate-100 p-2 text-[11px] dark:bg-slate-900">
          {result || "No server run yet."}
        </pre>
        <div>
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Your threads</h2>
          <ul className="space-y-1" data-testid="ssr-thread-list">
            {threads.map((t) => (
              <li key={t.id}>
                <button
                  data-testid="ssr-thread"
                  data-thread-id={t.id}
                  onClick={() => setThreadId(t.id)}
                  className={`w-full truncate rounded px-2 py-1 text-left ${t.id === threadId ? "bg-slate-200 dark:bg-slate-800" : "hover:bg-slate-100 dark:hover:bg-slate-900"}`}
                >
                  {t.name ?? t.id}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="min-h-0" data-testid="ssr-chat">
        {threadId ? (
          <CopilotChat key={threadId} agentId={THREADS_AGENT_ID} threadId={threadId} />
        ) : (
          <p className="p-6 text-sm text-slate-500">Start a server run, then its thread opens here.</p>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/intelligence/server-side-runs" subtitle={`agent: ${THREADS_AGENT_ID} · runAgentInThread from a server action`}>
      <ThreadsProvider>
        <Demo />
      </ThreadsProvider>
    </DemoFrame>
  );
}
