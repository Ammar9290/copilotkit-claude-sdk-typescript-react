"use client";

import { CopilotKit, useCopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useRef, useState } from "react";

import { prettyJson } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";

/**
 * /backend/runtime-endpoints —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/runtime-endpoints
 *
 * An HTTP console over the runtime's routes. Every button sends the exact
 * request the doc's tables describe and prints the raw status, headers and
 * body (SSE bodies stream in as they arrive). Multi-route calls hit the SHARED
 * runtime (`/api/copilotkit`, the Quickstart's); single-route calls hit
 * `/api/copilotkit-runtime-endpoints` (this page's `mode: "single-route"`
 * route). The "Provider / handler pairs" strip mounts tiny providers to show
 * which `useSingleEndpoint` values connect to which handler.
 */
const MULTI = "/api/copilotkit";
const SINGLE = "/api/copilotkit-runtime-endpoints";

type Probe = {
  id: string;
  label: string;
  url: (t: string) => string;
  method: "GET" | "POST";
  body?: (t: string) => unknown;
  /** The doc's documented outcome, shown next to the real one. */
  doc: string;
};

const runInput = (threadId: string, text = "Reply with exactly: pong") => ({
  threadId,
  runId: crypto.randomUUID(),
  messages: [{ id: crypto.randomUUID(), role: "user", content: text }],
  tools: [],
  context: [],
  state: {},
  forwardedProps: {},
});

const PROBES: Probe[] = [
  { id: "info", label: "GET /info", method: "GET", url: () => `${MULTI}/info`, doc: "200 · JSON listing registered agents" },
  {
    id: "inspector-metadata",
    label: "GET /inspector-metadata",
    method: "GET",
    url: () => `${MULTI}/inspector-metadata`,
    doc: "204 · Cache-Control: no-store, private (runtime is not Intelligence-backed)",
  },
  {
    id: "run",
    label: "POST /agent/default/run",
    method: "POST",
    url: () => `${MULTI}/agent/default/run`,
    body: (t) => runInput(t),
    doc: "200 · text/event-stream of AG-UI events",
  },
  {
    id: "connect",
    label: "POST /agent/default/connect",
    method: "POST",
    url: () => `${MULTI}/agent/default/connect`,
    body: (t) => ({ ...runInput(t), messages: [] }),
    doc: "200 · SSE replay of the thread (empty stream for an unseen thread)",
  },
  {
    id: "stop",
    label: "POST /agent/default/stop/:threadId",
    method: "POST",
    url: (t) => `${MULTI}/agent/default/stop/${t}`,
    body: () => ({}),
    doc: "stops the in-progress run on the thread, if any",
  },
  {
    id: "stop-bad",
    label: "POST /agent/default/stop/:threadId {bogus}",
    method: "POST",
    url: (t) => `${MULTI}/agent/default/stop/${t}`,
    body: () => ({ bogus: 1 }),
    doc: "400 · a body key other than runId is rejected",
  },
  {
    id: "threads",
    label: "GET /threads",
    method: "GET",
    url: () => `${MULTI}/threads`,
    doc: '403 · no identifyUser and no threads: { access: "open" }',
  },
  { id: "messages", label: "GET /threads/:id/messages", method: "GET", url: (t) => `${MULTI}/threads/${t}/messages`, doc: "200 · that thread's messages" },
  { id: "events", label: "GET /threads/:id/events", method: "GET", url: (t) => `${MULTI}/threads/${t}/events`, doc: "200 · compacted AG-UI events" },
  { id: "state", label: "GET /threads/:id/state", method: "GET", url: (t) => `${MULTI}/threads/${t}/state`, doc: "200 · last state snapshot" },
  { id: "clear", label: "POST /threads/clear", method: "POST", url: () => `${MULTI}/threads/clear`, body: () => ({}), doc: "403 · no identifyUser" },
  { id: "transcribe", label: "POST /transcribe", method: "POST", url: () => `${MULTI}/transcribe`, body: () => ({}), doc: "error · no transcription service configured" },
  {
    id: "unknown-agent",
    label: "POST /agent/nope/connect",
    method: "POST",
    url: () => `${MULTI}/agent/nope/connect`,
    body: (t) => ({ ...runInput(t), messages: [] }),
    doc: `404 · {"error":"Agent not found","message":"Agent 'nope' does not exist"}`,
  },
  {
    id: "single-info",
    label: 'single-route · {"method":"info"}',
    method: "POST",
    url: () => SINGLE,
    body: () => ({ method: "info" }),
    doc: "200 · runtime info",
  },
  {
    id: "single-run",
    label: 'single-route · {"method":"agent/run"}',
    method: "POST",
    url: () => SINGLE,
    body: (t) => ({ method: "agent/run", params: { agentId: "default" }, body: runInput(t) }),
    doc: "200 · SSE stream, same as the multi-route run",
  },
  {
    id: "single-get",
    label: "single-route · GET /info",
    method: "GET",
    url: () => `${SINGLE}/info`,
    doc: "404/405 · single-route serves one POST only",
  },
];

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/runtime-endpoints" subtitle="raw HTTP against the runtime">
      <div className="grid h-full min-h-0 lg:grid-cols-[24rem_1fr]">
        <Console />
      </div>
    </DemoFrame>
  );
}

type Result = { id: string; status: number; headers: string; body: string; done: boolean };

function Console() {
  const [threadId, setThreadId] = useState(() => crypto.randomUUID());
  const [active, setActive] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const abort = useRef<AbortController | null>(null);

  async function send(p: Probe) {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setActive(p.id);
    setResult({ id: p.id, status: 0, headers: "", body: "", done: false });
    let status = 0;
    let headers = "";
    let body = "";
    try {
      const res = await fetch(p.url(threadId), {
        method: p.method,
        headers: p.body ? { "content-type": "application/json" } : undefined,
        body: p.body ? JSON.stringify(p.body(threadId)) : undefined,
        signal: ctrl.signal,
      });
      status = res.status;
      headers = [...res.headers.entries()]
        .filter(([k]) => /content-type|cache-control|allow/.test(k))
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n");
      setResult({ id: p.id, status, headers, body, done: false });
      const reader = res.body?.getReader();
      const dec = new TextDecoder();
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        body += dec.decode(value, { stream: true });
        setResult({ id: p.id, status, headers, body, done: false });
      }
    } catch (e) {
      body += `\n[fetch error] ${String(e)}`;
    }
    setResult({ id: p.id, status, headers, body, done: true });
  }

  const probe = PROBES.find((p) => p.id === active);

  return (
    <>
      <aside className="min-h-0 space-y-1 overflow-y-auto border-r border-slate-200 p-3 dark:border-slate-800">
        <label className="block text-[11px] text-slate-500">
          threadId (shared by every thread-scoped probe)
          <span className="mt-0.5 flex gap-1">
            <input
              data-testid="thread-id"
              value={threadId}
              onChange={(e) => setThreadId(e.target.value)}
              className="min-w-0 flex-1 rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-900"
            />
            <button className="underline" onClick={() => setThreadId(crypto.randomUUID())}>
              new
            </button>
          </span>
        </label>
        {PROBES.map((p) => (
          <button
            key={p.id}
            data-testid={`probe-${p.id}`}
            onClick={() => send(p)}
            className={`block w-full rounded px-2 py-1 text-left font-mono text-[11px] ${
              active === p.id ? "bg-slate-200 dark:bg-slate-700" : "hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {p.label}
          </button>
        ))}
        <Pairs />
      </aside>
      <section className="flex min-h-0 flex-col">
        {probe && (
          <div className="shrink-0 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
            <p className="font-mono">
              {probe.method} {probe.url(threadId)}
            </p>
            <p className="text-slate-500">doc says: {probe.doc}</p>
          </div>
        )}
        <pre
          data-testid="probe-result"
          data-probe={result?.id ?? ""}
          data-status={result?.status ?? ""}
          data-done={String(result?.done ?? false)}
          className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-all p-4 font-mono text-[11px]"
        >
          {result
            ? `HTTP ${result.status || "…"}\n${result.headers}\n\n${prettyJson(result.body)}`
            : "Pick a route on the left. Start with GET /info, then POST /agent/default/run, then the /threads/:id routes for the same threadId."}
        </pre>
      </section>
    </>
  );
}

/** Provider/handler pairs: one provider per `useSingleEndpoint` value × handler mode. */
function Pairs() {
  const rows: { label: string; url: string; single?: boolean; doc: string }[] = [
    { label: "omitted → multi-route", url: MULTI, doc: "connects (auto)" },
    { label: "{false} → multi-route", url: MULTI, single: false, doc: "connects (rest)" },
    { label: "{true} → multi-route", url: MULTI, single: true, doc: "fails discovery" },
    { label: "omitted → single-route", url: SINGLE, doc: "connects (auto)" },
    { label: "{true} → single-route", url: SINGLE, single: true, doc: "connects (single)" },
    { label: "{false} → single-route", url: SINGLE, single: false, doc: "404 on GET /info" },
  ];
  return (
    <div className="mt-3 space-y-1 border-t border-slate-200 pt-2 dark:border-slate-800">
      <p className="text-[11px] font-semibold text-slate-500">Provider / handler pairs (live)</p>
      {rows.map((r) => (
        <CopilotKit key={r.label} runtimeUrl={r.url} useSingleEndpoint={r.single} enableInspector={false}>
          <PairStatus label={`useSingleEndpoint ${r.label}`} doc={r.doc} />
        </CopilotKit>
      ))}
    </div>
  );
}

function PairStatus({ label, doc }: { label: string; doc: string }) {
  const { copilotkit } = useCopilotKit();
  const [status, setStatus] = useState<string>(String(copilotkit.runtimeConnectionStatus));
  useEffect(() => {
    const t = setInterval(() => setStatus(String(copilotkit.runtimeConnectionStatus)), 500);
    return () => clearInterval(t);
  }, [copilotkit]);
  return (
    <p className="text-[11px]" data-testid="pair-row" data-label={label} data-status={status}>
      <code>{label}</code>:{" "}
      <b className={status === "connected" ? "text-emerald-600" : status === "error" ? "text-rose-600" : ""}>
        {status}
      </b>{" "}
      <span className="text-slate-400">(doc: {doc})</span>
    </p>
  );
}
