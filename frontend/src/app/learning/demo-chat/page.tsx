"use client";

/**
 * Automatic Learning — chat with an agent whose Threads the runtime assigns to
 * the `harness-learning` Space (`getLearningContainerId`, see the
 * copilotkit-intelligence route), plus the server-side Learning management
 * API (`/learning/manage`) showing that Space, its runs and Skill candidates.
 * https://docs.copilotkit.ai/claude-sdk-typescript/learning
 */
import { CopilotChat } from "@copilotkit/react-core/v2";
import { useCallback, useEffect, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { IntelligenceProvider } from "@/components/intelligence/intelligence-provider";

type Manage = {
  containers?: { id: string; name: string }[];
  container?: { id: string; name: string; projectId: number; createdAt: string };
  runs?: { id: string; status: string; failureCode?: string | null }[];
  candidates?: { id: string; status: string }[];
  error?: { status: number | null; code: string | null; message: string };
};

function LearningPanel() {
  const [data, setData] = useState<Manage | null>(null);
  const [startResult, setStartResult] = useState<string | null>(null);

  const load = useCallback(() => {
    void fetch("/learning/manage")
      .then((r) => r.json())
      .then(setData);
  }, []);
  useEffect(load, [load]);

  return (
    <aside className="min-h-0 space-y-3 overflow-auto border-l border-slate-200 p-4 text-sm dark:border-slate-800" data-testid="learning-panel">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Learning Space</h2>
        <button type="button" onClick={load} className="rounded border px-2 text-xs" data-testid="learning-refresh">
          Refresh
        </button>
      </div>
      {!data ? (
        <p className="text-slate-500">loading…</p>
      ) : data.error ? (
        <p className="text-rose-600" data-testid="learning-error">
          {data.error.status} {data.error.code}: {data.error.message}
        </p>
      ) : (
        <>
          <p data-testid="learning-container" data-container={data.container?.id}>
            <code>{data.container?.id}</code> — {data.container?.name} (project {data.container?.projectId})
          </p>
          <p className="text-xs text-slate-500">
            containers in project: {data.containers?.map((c) => c.id).join(", ") || "none"}
          </p>
          <div>
            <h3 className="font-medium">Runs ({data.runs?.length ?? 0})</h3>
            <ul className="text-xs" data-testid="learning-runs">
              {data.runs?.map((r) => (
                <li key={r.id}>
                  <code>{r.id.slice(0, 8)}</code> {r.status} {r.failureCode ?? ""}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-medium">Skill candidates ({data.candidates?.length ?? 0})</h3>
            <ul className="text-xs" data-testid="learning-candidates">
              {data.candidates?.map((c) => (
                <li key={c.id}>
                  <code>{c.id.slice(0, 8)}</code> {c.status}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            data-testid="learning-start-run"
            className="rounded border px-3 py-1"
            onClick={() => {
              setStartResult("starting…");
              void fetch("/learning/manage", { method: "POST" })
                .then((r) => r.json())
                .then((d: { admittedRun?: { id: string; status: string }; error?: { code: string | null; message: string } }) => {
                  setStartResult(d.error ? `error ${d.error.code ?? ""}: ${d.error.message}` : `admitted ${d.admittedRun?.id} (${d.admittedRun?.status})`);
                  load();
                });
            }}
          >
            Start manual run now
          </button>
          {startResult && <p className="text-xs" data-testid="learning-start-result">{startResult}</p>}
        </>
      )}
    </aside>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/learning" subtitle="Threads → harness-learning Space · experimental Learning API">
      <IntelligenceProvider>
        <div className="grid h-full grid-cols-1 md:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-h-0">
            <CopilotChat agentId="intelligence-agent" className="h-full" />
          </div>
          <LearningPanel />
        </div>
      </IntelligenceProvider>
    </DemoFrame>
  );
}
