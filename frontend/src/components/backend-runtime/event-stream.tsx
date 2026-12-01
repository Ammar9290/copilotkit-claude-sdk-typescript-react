"use client";

import type { useAgent } from "@copilotkit/react-core/v2";
import { useEffect, useRef, useState } from "react";

/**
 * A raw AG-UI event capture for one agent (harness debug panel, required by
 * CLAUDE.md for the Backend pages).
 *
 * It subscribes with `agent.subscribe({ onEvent })`, the catch-all callback,
 * so EVERY event that crosses the wire is listed - the same events the chat
 * consumes, printed instead of rendered. Bursts of *_CONTENT / *_ARGS deltas
 * collapse into one counted row; click a row to see the raw JSON.
 */
export type CapturedEvent = { seq: number; type: string; count: number; raw: unknown };

export function useEventCapture(agent: ReturnType<typeof useAgent>["agent"] | undefined) {
  const [events, setEvents] = useState<CapturedEvent[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    if (!agent) return;
    const sub = agent.subscribe({
      onEvent({ event }) {
        const type = String(event.type);
        const collapsible = /_CONTENT$|_ARGS$|_CHUNK$/.test(type);
        setEvents((list) => {
          const last = list[list.length - 1];
          if (collapsible && last?.type === type) {
            return [...list.slice(0, -1), { ...last, count: last.count + 1, raw: event }];
          }
          return [...list, { seq: seq.current++, type, count: 1, raw: event }];
        });
      },
    });
    return () => sub.unsubscribe();
  }, [agent]);

  return { events, clear: () => setEvents([]) };
}

const tone = (type: string) =>
  type.startsWith("RUN_ERROR") || type.includes("FAIL")
    ? "text-rose-700 dark:text-rose-300"
    : type.startsWith("TOOL")
      ? "text-amber-700 dark:text-amber-300"
      : type.startsWith("STATE") || type.startsWith("MESSAGES")
        ? "text-sky-700 dark:text-sky-300"
        : type.startsWith("REASONING")
          ? "text-violet-700 dark:text-violet-300"
          : "text-slate-900 dark:text-slate-100";

export function EventList({
  events,
  title = "AG-UI events",
  onClear,
}: {
  events: CapturedEvent[];
  title?: string;
  onClear?: () => void;
}) {
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [events.length]);

  return (
    <section className="flex min-h-0 flex-col" data-testid="event-stream">
      <h2 className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
        <span>
          {title} · <span data-testid="event-count">{events.length}</span>
        </span>
        {onClear && (
          <button onClick={onClear} className="normal-case underline underline-offset-4">
            clear
          </button>
        )}
      </h2>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {events.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            Send a message — every AG-UI event the agent streams lands here.
          </p>
        ) : (
          <ol className="space-y-0.5">
            {events.map((e) => (
              <li key={e.seq} data-testid="event-row" data-event-type={e.type}>
                <details className="rounded px-2 py-1 font-mono text-xs odd:bg-slate-50 dark:odd:bg-slate-800/40">
                  <summary className="flex cursor-pointer list-none items-baseline gap-3">
                    <span className="w-6 shrink-0 text-right text-slate-400">{e.seq}</span>
                    <span className={`font-semibold ${tone(e.type)}`}>{e.type}</span>
                    {e.count > 1 && <span className="text-slate-500">×{e.count}</span>}
                    <EventDetail raw={e.raw} />
                  </summary>
                  <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all text-[10px] text-slate-500">
                    {JSON.stringify(e.raw, null, 2)}
                  </pre>
                </details>
              </li>
            ))}
          </ol>
        )}
        <div ref={bottom} />
      </div>
    </section>
  );
}

function EventDetail({ raw }: { raw: unknown }) {
  const r = raw as Record<string, unknown>;
  const detail =
    (r.toolCallName as string) ??
    (r.name as string) ??
    (typeof r.message === "string" ? (r.message as string) : undefined) ??
    (r.type === "STATE_SNAPSHOT" ? Object.keys((r.snapshot as object) ?? {}).join(", ") : undefined);
  return detail ? <span className="truncate text-slate-500">{detail}</span> : null;
}
