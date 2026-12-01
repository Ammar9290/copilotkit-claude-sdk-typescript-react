"use client";

import { Component, useState, type ReactNode } from "react";

/** Harness chrome: tab strip that mounts only the active panel. */
export function Tabs({
  tabs,
  initial,
}: {
  tabs: { id: string; label: string; render: () => ReactNode }[];
  initial?: string;
}) {
  const [active, setActive] = useState(initial ?? tabs[0].id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <nav className="flex shrink-0 flex-wrap gap-1 border-b border-slate-200 px-3 pt-2 dark:border-slate-800">
        {tabs.map((t) => (
          <button
            key={t.id}
            data-testid={`tab-${t.id}`}
            data-active={t.id === current.id}
            onClick={() => setActive(t.id)}
            className={`rounded-t-md border-b-2 px-3 py-1.5 text-xs font-medium ${
              t.id === current.id
                ? "border-[var(--accent)] text-slate-900 dark:text-slate-100"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="min-h-0 flex-1" key={current.id} data-testid={`panel-${current.id}`}>
        {current.render()}
      </div>
    </div>
  );
}

/** Catches a render-time throw (e.g. `useAgent` for an unregistered name) and shows it. */
export class ErrorCatcher extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <pre
          data-testid="caught-error"
          className="whitespace-pre-wrap rounded-lg border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-100"
        >
          {this.state.error.message}
        </pre>
      );
    }
    return this.props.children;
  }
}

/** Fetches a URL and shows status + body verbatim. */
export function RawFetch({
  url,
  init,
  label,
  testId,
}: {
  url: string;
  init?: RequestInit;
  label?: string;
  testId: string;
}) {
  const [out, setOut] = useState<{ status: number; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-1">
      <button
        data-testid={`${testId}-button`}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const res = await fetch(url, init);
            setOut({ status: res.status, body: await res.text() });
          } catch (e) {
            setOut({ status: 0, body: String(e) });
          }
          setBusy(false);
        }}
        className="rounded-md border border-slate-300 px-2 py-1 font-mono text-xs hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
      >
        {label ?? `${init?.method ?? "GET"} ${url}`}
      </button>
      {out && (
        <pre
          data-testid={testId}
          data-status={out.status}
          className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded bg-slate-50 p-2 text-[11px] dark:bg-slate-900"
        >
          {`HTTP ${out.status}\n${prettyJson(out.body)}`}
        </pre>
      )}
    </div>
  );
}

export function prettyJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
