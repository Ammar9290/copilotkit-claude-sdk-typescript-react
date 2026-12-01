"use client";

import { CopilotChat, useThreads } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import {
  THREADS_AGENT_ID,
  ThreadsProvider,
} from "@/components/threads-streams/threads-provider";

/**
 * The concepts page made inspectable: auto-naming (first user message, cut to
 * 8 words), archive vs delete with `includeArchived` and `unarchiveThread`,
 * optimistic mutations, and the thread client's last error. Thread vs run is
 * visible as "one row, many messages".
 */
function Explained() {
  const [includeArchived, setIncludeArchived] = useState(true);
  const [active, setActive] = useState<string | undefined>();
  const [epoch, setEpoch] = useState(0);
  const [lastOp, setLastOp] = useState("");
  // #region doc
  const { threads, isLoading, error, renameThread, archiveThread, unarchiveThread, deleteThread } =
    useThreads({ agentId: THREADS_AGENT_ID, includeArchived });
  // #endregion doc

  const op = (label: string, p: Promise<void>) => {
    setLastOp(`${label}: pending…`);
    p.then(
      () => setLastOp(`${label}: resolved (server accepted)`),
      (e: Error) => setLastOp(`${label}: rejected — ${e.message}`),
    );
  };

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-[26rem_1fr]">
      <aside className="min-h-0 space-y-3 overflow-y-auto border-r border-slate-200 p-4 text-sm dark:border-slate-800">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" data-testid="include-archived" checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} />
            includeArchived
          </label>
          <button
            data-testid="explained-new"
            className="ml-auto rounded-md bg-[var(--accent)] px-3 py-1 text-xs text-white"
            onClick={() => {
              setActive(undefined);
              setEpoch((n) => n + 1);
            }}
          >
            New thread
          </button>
        </div>
        <p className="font-mono text-[11px] text-slate-500" data-testid="last-op">{lastOp || "no mutation yet"}</p>
        {error && <p className="rounded bg-rose-50 px-2 py-1 text-xs text-rose-800" data-testid="threads-error">error: {error.message}</p>}
        {isLoading ? (
          <p className="text-slate-500">Loading…</p>
        ) : (
          <ul className="space-y-1.5">
            {threads.map((t) => (
              <li key={t.id} data-testid="explained-row" data-thread-id={t.id} data-archived={String(!!t.archived)} className={`rounded border p-2 ${t.id === active ? "border-[var(--accent)]" : "border-slate-200 dark:border-slate-800"} ${t.archived ? "opacity-60" : ""}`}>
                <button className="block w-full truncate text-left" data-testid="explained-select" onClick={() => setActive(t.id)}>
                  <span data-testid="explained-name">{t.name ?? "(naming…)"}</span>
                  {t.archived && <span className="ml-1 text-xs text-amber-600">archived</span>}
                </button>
                <div className="mt-1 flex flex-wrap gap-1 text-[11px]">
                  <button className="rounded border px-1.5" data-testid="explained-rename" onClick={() => op("rename", renameThread(t.id, `Renamed ${new Date().toLocaleTimeString()}`))}>rename</button>
                  {t.archived ? (
                    <button className="rounded border px-1.5" data-testid="explained-unarchive" onClick={() => op("unarchive", unarchiveThread(t.id))}>unarchive</button>
                  ) : (
                    <button className="rounded border px-1.5" data-testid="explained-archive" onClick={() => op("archive", archiveThread(t.id))}>archive</button>
                  )}
                  <button className="rounded border border-rose-300 px-1.5 text-rose-600" data-testid="explained-delete" onClick={() => op("delete", deleteThread(t.id))}>delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>
      <div className="min-h-0">
        <CopilotChat key={`${active ?? "new"}-${epoch}`} agentId={THREADS_AGENT_ID} threadId={active} />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/intelligence/threads-explained" subtitle={`agent: ${THREADS_AGENT_ID} · naming, archive vs delete, optimistic updates`}>
      <ThreadsProvider>
        <Explained />
      </ThreadsProvider>
    </DemoFrame>
  );
}
