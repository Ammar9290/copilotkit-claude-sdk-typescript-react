"use client";

/**
 * Standalone collector — no CopilotKit provider involved.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/standalone-collector
 *
 * Left: a small app to click and type in (one button emits the doc's
 * `report.exported` outcome, one field carries `data-copilotkit-ignore`).
 * Right: the batches the local endpoint has received, polled every second.
 */
import { useEffect, useRef, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";

type Collector = typeof import("../capture")["collector"];
type Received = {
  receivedAt: number;
  batch: { trajectoryId: string; dropped: number; events: { name: string; value: unknown }[] };
};

const SINK = "/intelligence/standalone-collector/learning-events";

export default function Page() {
  const collectorRef = useRef<Collector | null>(null);
  const [trajectoryId, setTrajectoryId] = useState<string | null>(null);
  const [batches, setBatches] = useState<Received[]>([]);
  const [stopped, setStopped] = useState(false);

  // Harness glue: load the doc's capture.ts in the browser only (it starts on import).
  useEffect(() => {
    let cancelled = false;
    void fetch(SINK, { method: "DELETE" }).then(() =>
      import("../capture").then(({ collector }) => {
        if (cancelled) return;
        collectorRef.current = collector;
        setTrajectoryId(collector.trajectoryId);
      }),
    );
    const timer = setInterval(() => {
      void fetch(SINK)
        .then((r) => r.json())
        .then((d: { batches: Received[] }) => setBatches(d.batches));
    }, 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const events = batches.flatMap((b) => b.batch.events);

  return (
    <DemoFrame parentPath="/intelligence/standalone-collector" subtitle="@copilotkit/learning → httpSink → local endpoint">
      <div className="grid h-full grid-cols-1 md:grid-cols-2">
        <section className="space-y-4 overflow-auto p-5 text-sm" data-section="sample-app">
          <p className="text-xs text-slate-500">
            trajectoryId: <code data-testid="collector-trajectory">{trajectoryId ?? "starting…"}</code>
            {stopped && <span className="ml-2 font-semibold text-amber-600">stopped</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            <button data-testid="btn-approve" className="rounded bg-slate-800 px-3 py-1.5 text-white" type="button">
              Approve invoice
            </button>
            <button
              data-testid="btn-export"
              className="rounded bg-[var(--accent)] px-3 py-1.5 text-white"
              type="button"
              onClick={() => {
                // Doc: "Add events for outcomes"
                collectorRef.current?.emit("report.exported", { format: "csv", rows: 120 });
              }}
            >
              Export CSV (emits report.exported)
            </button>
            <button
              data-testid="btn-stop"
              className="rounded border px-3 py-1.5"
              type="button"
              onClick={() => {
                // Doc: "Stop when the session ends"
                collectorRef.current?.stop();
                setStopped(true);
              }}
            >
              collector.stop()
            </button>
          </div>
          <label className="block">
            <span className="text-xs text-slate-500">Greeting (captured)</span>
            <input data-testid="input-greeting" name="greeting" className="mt-1 block w-full rounded border px-2 py-1" />
          </label>
          <label className="block">
            <span className="text-xs text-slate-500">Private note (data-copilotkit-ignore)</span>
            <input data-testid="input-ignored" data-copilotkit-ignore className="mt-1 block w-full rounded border px-2 py-1" />
          </label>
        </section>
        <section className="min-h-0 overflow-auto border-l border-slate-200 p-4 dark:border-slate-800">
          <h2 className="text-sm font-semibold">
            Received at the sink: <span data-testid="batch-count">{batches.length}</span> batches,{" "}
            <span data-testid="event-count">{events.length}</span> events
          </h2>
          <ul className="mt-2 space-y-1 font-mono text-xs" data-testid="event-list">
            {events.map((e, i) => (
              <li key={i} data-testid="sink-event" data-name={e.name} className="truncate">
                <b>{e.name}</b> {JSON.stringify(e.value).slice(0, 160)}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DemoFrame>
  );
}
