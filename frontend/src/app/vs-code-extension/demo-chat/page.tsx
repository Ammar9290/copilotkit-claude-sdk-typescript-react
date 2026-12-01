"use client";

import { CopilotChat } from "@copilotkit/react-core/v2";
import { useEffect, useRef, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";

/**
 * /vs-code-extension — https://docs.copilotkit.ai/claude-sdk-typescript/vs-code-extension
 *
 * The extension itself cannot run here. Its "AG-UI Inspector" sidebar is,
 * per the doc, an SSE client of `{runtimeUrl}/cpk-debug-events` — a runtime
 * route we CAN exercise. This page opens that same stream on the shared
 * runtime (`/api/copilotkit/cpk-debug-events`) with an `EventSource` and lists
 * what the extension would show, next to a chat that produces events.
 * (Harness view — not the extension's UI.)
 */
type Row = { seq: number; agentId?: string; type: string; raw: string };

export default function Page() {
  const [rows, setRows] = useState<Row[]>([]);
  const [state, setState] = useState("connecting");
  const seq = useRef(0);

  useEffect(() => {
    const es = new EventSource("/api/copilotkit/cpk-debug-events");
    es.onopen = () => setState("open");
    es.onerror = () => setState("error / reconnecting");
    es.onmessage = (m) => {
      try {
        const data = JSON.parse(m.data) as { agentId?: string; event?: { type?: string } };
        setRows((r) => [...r.slice(-300), { seq: seq.current++, agentId: data.agentId, type: data.event?.type ?? "?", raw: m.data }]);
      } catch {}
    };
    return () => es.close();
  }, []);

  return (
    <DemoFrame parentPath="/vs-code-extension" subtitle="GET /api/copilotkit/cpk-debug-events">
      <div className="grid h-full min-h-0 lg:grid-cols-2">
        <CopilotChat className="h-full" />
        <section className="flex min-h-0 flex-col border-l border-slate-200 dark:border-slate-800">
          <h2 className="shrink-0 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            cpk-debug-events · <span data-testid="debug-state">{state}</span> ·{" "}
            <span data-testid="debug-count">{rows.length}</span> events
          </h2>
          <ol className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-3 font-mono text-[11px]">
            {rows.map((r) => (
              <li key={r.seq} data-testid="debug-row" data-event-type={r.type}>
                <details>
                  <summary className="cursor-pointer">
                    <span className="text-slate-400">{r.agentId}</span> <b>{r.type}</b>
                  </summary>
                  <pre className="whitespace-pre-wrap break-all text-[10px] text-slate-500">{r.raw.slice(0, 2000)}</pre>
                </details>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </DemoFrame>
  );
}
