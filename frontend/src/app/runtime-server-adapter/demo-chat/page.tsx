"use client";

import { CopilotChat, CopilotKit, useCopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /runtime-server-adapter —
 * https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter
 *
 * On load the page asks the harness launcher (`/api/copilotkit-runtime-server-adapter/start`)
 * to start every standalone server sample as a real process on ports
 * 4240–4252. Pick one on the left: the chat mounts the doc's "Connecting Your
 * Frontend" provider — `<CopilotKit runtimeUrl="http://localhost:<port>/api/copilotkit">`
 * — talking to that server directly (cross-origin). The two Next.js App Router
 * samples are real routes in this app.
 */
type Server = {
  id: string;
  label: string;
  port?: number;
  url: string;
  mode: string;
  up: boolean;
  agents: string[];
  log?: string;
};

const NEXT_ROUTES: Server[] = [
  {
    id: "next-multi",
    label: "Next.js App Router · multi-route ([...path])",
    url: "/api/copilotkit-runtime-server-adapter-next",
    mode: "multi",
    up: true,
    agents: ["default"],
  },
  {
    id: "next-single",
    label: "Next.js App Router · single-route",
    url: "/api/copilotkit-runtime-server-adapter-next-single",
    mode: "single",
    up: true,
    agents: ["default"],
  },
];

export default function Page() {
  const [servers, setServers] = useState<Server[] | null>(null);
  const [selected, setSelected] = useState("express-multi");

  useEffect(() => {
    fetch("/api/copilotkit-runtime-server-adapter/start")
      .then((r) => r.json())
      .then((s: Server[]) => setServers([...s, ...NEXT_ROUTES]))
      .catch(() => setServers(NEXT_ROUTES));
  }, []);

  const current = servers?.find((s) => s.id === selected);

  return (
    <DemoFrame parentPath="/runtime-server-adapter" subtitle="standalone runtimes on :4240–4252">
      <div className="grid h-full min-h-0 lg:grid-cols-[20rem_1fr]">
        <aside className="min-h-0 overflow-y-auto border-r border-slate-200 p-2 text-xs dark:border-slate-800" data-testid="server-list">
          {!servers && <p className="p-3 text-slate-500" data-testid="servers-starting">starting servers…</p>}
          {servers?.map((s) => (
            <button
              key={s.id}
              data-testid={`server-${s.id}`}
              data-up={s.up}
              onClick={() => setSelected(s.id)}
              className={`mb-0.5 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left ${
                s.id === selected ? "bg-slate-200 dark:bg-slate-700" : "hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span className={s.up ? "text-emerald-600" : "text-rose-600"}>●</span>
              <span className="flex-1">{s.label}</span>
              <span className="font-mono text-slate-400">{s.port ?? "next"}</span>
            </button>
          ))}
        </aside>
        <section className="flex min-h-0 flex-col">
          {current && (
            <>
              <div className="shrink-0 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
                <p>
                  runtimeUrl <code data-testid="current-url">{current.url}</code> · {current.mode}-route ·{" "}
                  {current.up ? `agents: ${current.agents.join(", ")}` : "NOT LISTENING"}
                </p>
                {!current.up && current.log && (
                  <pre className="mt-1 whitespace-pre-wrap text-rose-700">{current.log}</pre>
                )}
              </div>
              {/* #region doc-frontend */}
              <CopilotKit key={current.id} runtimeUrl={current.url} enableInspector={nestedInspectorSetting}>
                <Status />
                <CopilotChat className="min-h-0 flex-1" />
              </CopilotKit>
              {/* #endregion doc-frontend */}
            </>
          )}
        </section>
      </div>
    </DemoFrame>
  );
}

function Status() {
  const { copilotkit } = useCopilotKit();
  const [status, setStatus] = useState(String(copilotkit.runtimeConnectionStatus));
  useEffect(() => {
    const t = setInterval(() => setStatus(String(copilotkit.runtimeConnectionStatus)), 500);
    return () => clearInterval(t);
  }, [copilotkit]);
  return (
    <p className="shrink-0 px-4 py-1 text-[11px] text-slate-500">
      provider ↔ runtime: <b data-testid="runtime-status">{status}</b>
    </p>
  );
}
