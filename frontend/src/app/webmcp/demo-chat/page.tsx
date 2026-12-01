"use client";

/**
 * /webmcp demo.
 *
 * Doc code: `<OrderSearch />` (../OrderSearch.tsx) mounted inside the app's
 * EXISTING provider (the root `<CopilotKit>`, as the doc requires), and the
 * core-only `../webmcp.ts`, loaded on demand.
 *
 * Harness: the `document.modelContext` test double (installed only when the
 * real API is absent — see ../model-context-double.ts), the "WebMCP
 * inspector" panel that lists what CopilotKit registered and calls it the way
 * a browser agent would, and the chat (agent `webmcp`) that calls the SAME
 * handler as a normal frontend tool.
 */
import { CopilotChat } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";

import { OrderSearch } from "../OrderSearch";
import {
  DOUBLE_CHANGE_EVENT,
  installModelContextDouble,
  readDouble,
  type RegisteredTool,
} from "../model-context-double";
import { orderSearchLog } from "../orders";

// Must run before <OrderSearch> mounts, so CopilotKit's WebMCP registry finds
// a model context on its first sync.
if (typeof window !== "undefined") installModelContextDouble();

function useDoubleSnapshot() {
  const [, bump] = useState(0);
  useEffect(() => {
    const on = () => bump((n) => n + 1);
    window.addEventListener(DOUBLE_CHANGE_EVENT, on);
    window.addEventListener("orders-searched", on);
    return () => {
      window.removeEventListener(DOUBLE_CHANGE_EVENT, on);
      window.removeEventListener("orders-searched", on);
    };
  }, []);
  const d = readDouble();
  return { tools: d ? [...d.tools.values()] : [], rejected: d?.rejected ?? [] };
}

function Inspector() {
  const { tools, rejected } = useDoubleSnapshot();
  const [status, setStatus] = useState<"open" | "shipped" | "delivered">("open");
  const [result, setResult] = useState<string | null>(null);
  const [coreLoaded, setCoreLoaded] = useState(false);
  // Read after mount: the server render has no document, so hydrate first.
  const [MODE, setMode] = useState<"real" | "double" | "none">("none");
  useEffect(() => setMode(installModelContextDouble()), []);

  const call = async (tool: RegisteredTool) => {
    try {
      const out = await tool.execute({ status }, {});
      setResult(typeof out === "string" ? out : JSON.stringify(out));
    } catch (e) {
      setResult(`error: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto p-5 text-sm">
      <div
        data-testid="webmcp-mode"
        data-mode={MODE}
        className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
      >
        {MODE === "real"
          ? "Real document.modelContext detected — registrations go to the browser."
          : "No native WebMCP in this browser: using the harness test double for document.modelContext."}
      </div>

      <section>
        <h2 className="font-semibold">Registered on document.modelContext</h2>
        {MODE === "real" ? (
          <p className="text-slate-500">Use Chrome&apos;s Model Context Tool Inspector to see them.</p>
        ) : tools.length === 0 ? (
          <p data-testid="webmcp-empty" className="text-slate-500">Nothing registered.</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {tools.map((t) => (
              <li
                key={t.name}
                data-testid="webmcp-tool"
                data-name={t.name}
                className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
              >
                <p className="font-mono font-semibold">{t.name}</p>
                <p className="text-slate-500">{t.description}</p>
                <pre className="mt-2 overflow-auto rounded bg-slate-100 p-2 text-[11px] dark:bg-slate-800">
                  {JSON.stringify({ inputSchema: t.inputSchema, annotations: t.annotations }, null, 2)}
                </pre>
                <div className="mt-2 flex items-center gap-2">
                  <select
                    data-testid="webmcp-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as typeof status)}
                    className="rounded border border-slate-300 px-1 py-0.5 dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option>open</option>
                    <option>shipped</option>
                    <option>delivered</option>
                  </select>
                  <button
                    type="button"
                    data-testid="webmcp-call"
                    onClick={() => void call(t)}
                    className="rounded bg-indigo-600 px-2 py-1 text-xs font-medium text-white"
                  >
                    Call as a browser agent
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {result && (
          <pre data-testid="webmcp-result" className="mt-2 overflow-auto rounded bg-emerald-50 p-2 text-[11px] dark:bg-emerald-950/40">
            {result}
          </pre>
        )}
      </section>

      <section>
        <h2 className="font-semibold">Handler calls (any caller)</h2>
        <ul data-testid="order-search-log" className="mt-1 space-y-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
          {orderSearchLog.length === 0 && <li>none yet</li>}
          {orderSearchLog.map((l, i) => (
            <li key={i} data-testid="order-search-log-entry">
              {l.at} searchOrders({l.status}) → {l.count}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-semibold">Core-only sample (webmcp.ts)</h2>
        <button
          type="button"
          data-testid="webmcp-load-core"
          disabled={coreLoaded}
          onClick={() => void import("../webmcp").then(() => setCoreLoaded(true))}
          className="mt-1 rounded border border-slate-300 px-2 py-1 text-xs disabled:opacity-50 dark:border-slate-700"
        >
          {coreLoaded ? "webmcp.ts loaded" : "Load webmcp.ts (new CopilotKitCore)"}
        </button>
        {rejected.length > 0 && (
          <ul data-testid="webmcp-rejected" className="mt-1 text-xs text-rose-700 dark:text-rose-300">
            {rejected.map((r, i) => (
              <li key={i}>
                rejected {r.name}: {r.reason}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/webmcp" subtitle="agent: webmcp · root provider">
      <OrderSearch />
      <div className="grid h-full grid-cols-1 md:grid-cols-[1fr_28rem]">
        <div className="min-h-0">
          <CopilotChat agentId="webmcp" className="h-full" />
        </div>
        <div className="min-h-0 border-l border-slate-200 dark:border-slate-800">
          <Inspector />
        </div>
      </div>
    </DemoFrame>
  );
}
