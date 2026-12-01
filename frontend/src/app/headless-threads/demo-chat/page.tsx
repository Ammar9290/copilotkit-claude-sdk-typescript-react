"use client";

import { CopilotChat, useThreads } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import {
  THREADS_AGENT_ID,
  ThreadsProvider,
} from "@/components/threads-streams/threads-provider";

import { PinnedThreadAgent } from "./pinned-thread-agent";

// #region doc
// Doc "List and manage threads with useThreads" + "Add pagination" — the
// doc's ThreadSidebar with agentId "default" → THREADS_AGENT_ID (harness id).
// Harness additions, marked: a Delete button (the doc destructures
// deleteThread but never renders it), a New conversation button, testids,
// styling, and highlighting the active row.
function ThreadSidebar({
  onSelectThread,
  onNewThread, // harness
  activeThreadId, // harness
}: {
  onSelectThread: (threadId: string) => void;
  onNewThread: () => void;
  activeThreadId?: string;
}) {
  const {
    threads,
    isLoading,
    renameThread,
    archiveThread,
    deleteThread,
    hasMoreThreads,
    isFetchingMoreThreads,
    fetchMoreThreads,
    error,
  } = useThreads({ agentId: THREADS_AGENT_ID, limit: 20 });

  if (isLoading) return <div className="p-4 text-sm text-slate-500" data-testid="threads-loading">Loading...</div>;

  return (
    <div className="flex h-full flex-col" data-testid="thread-sidebar">
      <div className="shrink-0 border-b border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          data-testid="new-thread"
          onClick={onNewThread}
          className="w-full rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white"
        >
          New conversation
        </button>
      </div>
      {error && (
        <p className="border-b border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800" data-testid="threads-error">
          {error.message}
        </p>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {threads.length === 0 && (
          <p className="p-2 text-sm text-slate-500" data-testid="threads-empty">No threads yet. Send a message.</p>
        )}
        {threads.map((thread) => (
          <div
            key={thread.id}
            data-testid="thread-row"
            data-thread-id={thread.id}
            className={`mb-1 rounded-md border p-2 ${thread.id === activeThreadId ? "border-[var(--accent)]" : "border-transparent hover:border-slate-300 dark:hover:border-slate-700"}`}
          >
            <button
              type="button"
              data-testid="thread-select"
              onClick={() => onSelectThread(thread.id)}
              className="block w-full truncate text-left text-sm text-slate-800 dark:text-slate-100"
            >
              {thread.name ?? "New conversation"}
            </button>
            <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
              <button type="button" data-testid="thread-rename" className="rounded border border-slate-300 px-1.5 py-0.5 dark:border-slate-600" onClick={() => renameThread(thread.id, "Renamed")}>
                Rename
              </button>
              <button type="button" data-testid="thread-archive" className="rounded border border-slate-300 px-1.5 py-0.5 dark:border-slate-600" onClick={() => archiveThread(thread.id)}>
                Archive
              </button>
              {/* harness: deleteThread is destructured in the doc but not wired */}
              <button type="button" data-testid="thread-delete" className="rounded border border-rose-300 px-1.5 py-0.5 text-rose-600" onClick={() => deleteThread(thread.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {hasMoreThreads && (
          <button
            onClick={fetchMoreThreads}
            disabled={isFetchingMoreThreads}
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          >
            {isFetchingMoreThreads ? "Loading..." : "Load more"}
          </button>
        )}
      </div>
    </div>
  );
}

// Doc "Switch between threads": selected id → <CopilotChat threadId>.
function App() {
  const [activeThreadId, setActiveThreadId] = useState<string | undefined>();
  // Harness: with no threadId prop the chat falls back to an id minted once
  // at mount, so clearing the prop alone returns to the SAME id. Bumping a
  // key remounts the chat, which mints a fresh one.
  const [epoch, setEpoch] = useState(0);
  const [showPinned, setShowPinned] = useState(false); // harness

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-[18rem_1fr]">
      <div className="min-h-0 border-r border-slate-200 dark:border-slate-800">
        <ThreadSidebar
          onSelectThread={setActiveThreadId}
          activeThreadId={activeThreadId}
          onNewThread={() => {
            setActiveThreadId(undefined);
            setEpoch((n) => n + 1);
          }}
        />
      </div>
      <div className="flex min-h-0 flex-col">
        {/* Harness: opt-in, because mounting the doc's thread-scoped useAgent
            for the SAME thread as the chat stops the chat rendering the
            replayed history (README §9). */}
        <label className="flex shrink-0 items-center gap-1.5 border-b border-slate-200 px-3 py-1 text-[11px] text-slate-500 dark:border-slate-800">
          <input type="checkbox" data-testid="toggle-pinned" checked={showPinned} onChange={(e) => setShowPinned(e.target.checked)} />
          mount thread-scoped useAgent for the selected thread
        </label>
        {showPinned && <PinnedThreadAgent threadId={activeThreadId} />}
        <div className="min-h-0 flex-1">
          <CopilotChat key={epoch} agentId={THREADS_AGENT_ID} threadId={activeThreadId} />
        </div>
      </div>
    </div>
  );
}
// #endregion doc

export default function Page() {
  return (
    <DemoFrame parentPath="/headless-threads" subtitle={`agent: ${THREADS_AGENT_ID} · useThreads + threadId handoff`}>
      <ThreadsProvider>
        <App />
      </ThreadsProvider>
    </DemoFrame>
  );
}
