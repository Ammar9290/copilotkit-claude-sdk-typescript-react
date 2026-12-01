"use client";

import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { RawFetch, Tabs } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /backend/agent-runner —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner
 *
 * Tab 1: `SqliteAgentRunner` (doc step 2). The thread id is kept in the URL
 * (`?thread=`), so a page reload reconnects to the same thread and the runner
 * replays it. "Replay from a fresh runner" opens a second SqliteAgentRunner
 * on the same file server-side. The doc says its thread read routes answer 422.
 *
 * Tab 2: the doc's `MyRunner extends InMemoryAgentRunner` with
 * `onConcurrentRun: "supersede"`: the log shows the overrides firing, and
 * "Fire two runs" sends two overlapping runs on one thread.
 */
const SQLITE = "/api/copilotkit-agent-runner";
const MEMORY = "/api/copilotkit-agent-runner-memory";

function useUrlThread(): string | null {
  const [threadId, setThreadId] = useState<string | null>(null);
  useEffect(() => {
    const url = new URL(window.location.href);
    let id = url.searchParams.get("thread");
    if (!id) {
      id = crypto.randomUUID();
      url.searchParams.set("thread", id);
      window.history.replaceState(null, "", url);
    }
    setThreadId(id);
  }, []);
  return threadId;
}

function Sqlite() {
  const threadId = useUrlThread();
  if (!threadId) return null;
  return (
    <CopilotKit runtimeUrl={SQLITE} enableInspector={nestedInspectorSetting}>
      <div className="grid h-full min-h-0 lg:grid-cols-[1fr_24rem]">
        <CopilotChat threadId={threadId} className="h-full min-h-0" />
        <aside className="space-y-3 overflow-auto border-l border-slate-200 p-3 text-xs dark:border-slate-800">
          <p>
            thread <code data-testid="sqlite-thread">{threadId}</code>
          </p>
          <p className="text-slate-500">
            Send a message, then reload the page: the transcript comes back from{" "}
            <code>./data/threads.db</code>.
          </p>
          <RawFetch
            testId="sqlite-replay"
            label="Replay from a fresh runner on the same file"
            url={`${SQLITE}/__harness/replay?threadId=${threadId}`}
          />
          <RawFetch testId="sqlite-messages" url={`${SQLITE}/threads/${threadId}/messages`} />
          <RawFetch testId="sqlite-threads" url={`${SQLITE}/threads`} />
        </aside>
      </div>
    </CopilotKit>
  );
}

function runBody(threadId: string, text: string) {
  return JSON.stringify({
    threadId,
    runId: crypto.randomUUID(),
    messages: [{ id: crypto.randomUUID(), role: "user", content: text }],
    tools: [],
    context: [],
    state: {},
    forwardedProps: {},
  });
}

/** Two overlapping runs on one thread; returns each run's terminal event. */
function Concurrent({ base, testId }: { base: string; testId: string }) {
  const [out, setOut] = useState<string | null>(null);
  return (
    <div className="space-y-1">
      <button
        data-testid={`${testId}-button`}
        onClick={async () => {
          setOut("running…");
          const threadId = crypto.randomUUID();
          const one = async (label: string, text: string) => {
            const res = await fetch(`${base}/agent/default/run`, {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: runBody(threadId, text),
            });
            const body = await res.text();
            const types = [...body.matchAll(/"type":"([A-Z_]+)"/g)].map((m) => m[1]);
            const err = body.match(/"message":"([^"]*)"/)?.[1];
            return `${label}: HTTP ${res.status} · last event ${types.at(-1) ?? "none"}${err ? ` · ${err}` : ""}${
              res.status >= 400 ? ` · ${body.slice(0, 160)}` : ""
            }`;
          };
          const first = one("run #1", "Count slowly from 1 to 30, one number per line.");
          await new Promise((r) => setTimeout(r, 1500));
          const second = one("run #2", "Reply with exactly: second run");
          setOut((await Promise.all([first, second])).join("\n"));
        }}
        className="rounded-md border border-slate-300 px-2 py-1 font-mono text-xs dark:border-slate-700"
      >
        Fire two runs on one thread
      </button>
      {out && (
        <pre data-testid={testId} className="whitespace-pre-wrap rounded bg-slate-50 p-2 text-[11px] dark:bg-slate-900">
          {out}
        </pre>
      )}
    </div>
  );
}

function Memory() {
  return (
    <CopilotKit runtimeUrl={MEMORY} enableInspector={nestedInspectorSetting}>
      <div className="grid h-full min-h-0 lg:grid-cols-[1fr_24rem]">
        <CopilotChat className="h-full min-h-0" />
        <aside className="space-y-3 overflow-auto border-l border-slate-200 p-3 text-xs dark:border-slate-800">
          <RawFetch testId="runner-log" label="MyRunner override log" url={`${MEMORY}/__harness/log`} />
          <p className="text-slate-500">
            <code>onConcurrentRun: &quot;supersede&quot;</code> — run #1 should be aborted and run #2
            finish:
          </p>
          <Concurrent base={MEMORY} testId="supersede" />
          <p className="text-slate-500">
            The SQLite runtime uses no option — concurrency behaviour of that runner, for comparison:
          </p>
          <Concurrent base={SQLITE} testId="sqlite-concurrent" />
        </aside>
      </div>
    </CopilotKit>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/agent-runner" subtitle="SqliteAgentRunner · MyRunner">
      <Tabs
        tabs={[
          { id: "sqlite", label: "SqliteAgentRunner (durable)", render: () => <Sqlite /> },
          { id: "memory", label: "MyRunner + supersede", render: () => <Memory /> },
        ]}
      />
    </DemoFrame>
  );
}
