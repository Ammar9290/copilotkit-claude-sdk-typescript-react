"use client";

import { CopilotChat, useThreads } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import {
  THREADS_AGENT_ID,
  ThreadsProvider,
} from "@/components/threads-streams/threads-provider";

/**
 * Harness stand-in for "your existing thread system": a tiny native store
 * (browser localStorage) holding conversation ids + titles. The doc's example
 * is a LangGraph checkpointer; the Claude Agent SDK has no equivalent the
 * docs name, so the native side is mocked. What matters is the doc's flow:
 * reuse the native id as the CopilotKit threadId, never mint a new one.
 */
type NativeConversation = { id: string; title: string };
const KEY = "byots-native-store";
function loadNative(): NativeConversation[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}
function saveNative(list: NativeConversation[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}

// #region doc
// Doc "Example: keep an existing ... conversation", step 2 — the doc's
// SupportConversation with agentId "support" → THREADS_AGENT_ID and the
// hard-coded UUID → the selected native id (harness).
function SupportConversation({ threadId }: { threadId: string }) {
  return <CopilotChat agentId={THREADS_AGENT_ID} threadId={threadId} />;
}
// #endregion doc

function Demo() {
  const [native, setNative] = useState<NativeConversation[]>([]);
  const [selected, setSelected] = useState<string | undefined>();
  const { threads } = useThreads({ agentId: THREADS_AGENT_ID, includeArchived: true });

  useEffect(() => {
    const list = loadNative();
    setNative(list);
    setSelected(list[0]?.id);
  }, []);

  const createNative = () => {
    const conv = { id: crypto.randomUUID(), title: `Native conversation ${native.length + 1}` };
    const next = [conv, ...native];
    setNative(next);
    saveNative(next);
    setSelected(conv.id);
  };

  const record = threads.find((t) => t.id === selected);

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-[22rem_1fr]">
      <aside className="min-h-0 space-y-4 overflow-y-auto border-r border-slate-200 p-4 text-sm dark:border-slate-800">
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Native store (your system)</h2>
          <button data-testid="create-native" onClick={createNative} className="mb-2 rounded-md bg-[var(--accent)] px-3 py-1.5 text-white">
            Create native conversation
          </button>
          <ul className="space-y-1">
            {native.map((c) => (
              <li key={c.id}>
                <button
                  data-testid="native-row"
                  data-thread-id={c.id}
                  onClick={() => setSelected(c.id)}
                  className={`w-full rounded px-2 py-1 text-left ${c.id === selected ? "bg-slate-200 dark:bg-slate-800" : "hover:bg-slate-100 dark:hover:bg-slate-900"}`}
                >
                  <div className="font-medium" data-testid="native-title">{c.title}</div>
                  <div className="truncate font-mono text-[10px] text-slate-500">{c.id}</div>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section data-testid="intelligence-record">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Intelligence record for this id</h2>
          {!selected ? (
            <p className="text-slate-500">Select or create a native conversation.</p>
          ) : record ? (
            <p data-testid="record-status" data-state="present">
              ✅ recorded as <strong data-testid="record-name">{record.name ?? "(unnamed)"}</strong>
              {record.archived ? " (archived)" : ""}
            </p>
          ) : (
            <p data-testid="record-status" data-state="absent" className="text-slate-500">
              ❌ no record yet — opening the chat alone does not create one. Send a message.
            </p>
          )}
        </section>
      </aside>
      <div className="min-h-0">
        {selected ? <SupportConversation key={selected} threadId={selected} /> : null}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/intelligence/bring-your-own-thread-system" subtitle={`agent: ${THREADS_AGENT_ID} · native id reused as threadId`}>
      <ThreadsProvider>
        <Demo />
      </ThreadsProvider>
    </DemoFrame>
  );
}
