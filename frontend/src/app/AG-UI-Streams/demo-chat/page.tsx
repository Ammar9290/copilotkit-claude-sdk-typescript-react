"use client";

import {
  CopilotChat,
  CopilotChatConfigurationProvider,
  CopilotThreadsDrawer,
} from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import {
  THREADS_AGENT_ID,
  ThreadsProvider,
} from "@/components/threads-streams/threads-provider";

/**
 * The overview's "Verify your first thread" step as a test surface: create a
 * conversation in the drawer + chat, reload the page, reopen it, and the full
 * history returns from Intelligence.
 *
 * Harness glue: the active thread is mirrored into `?thread=` so a plain
 * browser reload reopens the SAME stable threadId (the overview's step 1).
 * That makes the chat prop-controlled, so — per the Drawer doc's controlled
 * pattern — the drawer gets `onThreadSelect` / `onNewThread`.
 */
function useUrlThread() {
  const [threadId, setThreadId] = useState<string | null>(null);
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("thread");
    setThreadId(fromUrl ?? crypto.randomUUID());
  }, []);
  useEffect(() => {
    if (!threadId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("thread", threadId);
    window.history.replaceState(null, "", url);
  }, [threadId]);
  return [threadId, setThreadId] as const;
}

function Streams() {
  const [threadId, setThreadId] = useUrlThread();
  if (!threadId) return null;
  return (
    <CopilotChatConfigurationProvider threadId={threadId}>
      <div style={{ display: "flex", height: "100%" }}>
        <CopilotThreadsDrawer
          onThreadSelect={(id) => setThreadId(id)}
          onNewThread={() => setThreadId(crypto.randomUUID())}
        />
        <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-3 py-2 text-xs dark:border-slate-800">
            <span className="text-slate-500">threadId</span>
            <code data-testid="stream-thread-id" className="truncate font-mono">{threadId}</code>
            <button
              type="button"
              data-testid="reload-page"
              onClick={() => window.location.reload()}
              className="rounded-md border border-slate-300 px-2 py-1 dark:border-slate-600"
            >
              Reload page
            </button>
          </header>
          <div style={{ flex: 1, minHeight: 0 }}>
            <CopilotChat />
          </div>
        </main>
      </div>
    </CopilotChatConfigurationProvider>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/AG-UI-Streams" subtitle={`agent: ${THREADS_AGENT_ID} · create → reload → history returns`}>
      <ThreadsProvider>
        <Streams />
      </ThreadsProvider>
    </DemoFrame>
  );
}
