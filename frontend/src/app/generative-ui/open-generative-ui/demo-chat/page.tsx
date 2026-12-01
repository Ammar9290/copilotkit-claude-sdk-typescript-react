"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

import { openGenUiSandboxFunctions } from "../sandbox-functions";

/**
 * Open Generative UI — both doc demos behind one tab bar (`?tab=basic|advanced`).
 * Each tab mounts its own nested <CopilotKit> against /api/copilotkit-ogui,
 * exactly as the doc's two page.tsx samples do.
 *
 * Harness deltas, all marked below:
 *  - `h-screen` → `h-full` so the chat fits under the DemoFrame bar.
 *  - `Chat` is never published ("renders `<CopilotChat agentId=…/>` and adds
 *    suggestion pills"); here it is the bare chat.
 *  - `VISUALIZATION_DESIGN_SKILL` is referenced but never published; a short
 *    stand-in string is used.
 *  - The advanced tab wraps each doc handler so its calls also show in a
 *    visible "host log" (the doc handlers only `console.log`).
 */

// HARNESS GLUE — the doc never publishes VISUALIZATION_DESIGN_SKILL.
const VISUALIZATION_DESIGN_SKILL =
  "Design for data visualisation: a clean white card, generous padding, one accent colour " +
  "(#6366f1), system-ui font, clear headings. Prefer Chart.js from a CDN for charts.";

function Chat({ agentId }: { agentId: string }) {
  return <CopilotChat agentId={agentId} />;
}

function BasicDemo() {
  // #region doc-basic
  // Minimal Open Generative UI frontend: the built-in activity renderer is
  // registered by CopilotKitProvider, so a plain <CopilotChat /> is enough —
  // no custom tool renderers, no activity-renderer registration.
  // We DO pass `openGenerativeUI.designSkill` to swap in visualisation-tuned
  // guidance in place of the default shadcn design skill.
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-ogui"
      agent="open-gen-ui"
      openGenerativeUI={{ designSkill: VISUALIZATION_DESIGN_SKILL }}
    >
      <div className="flex justify-center items-center h-full w-full">
        <div className="h-full w-full max-w-4xl flex flex-col p-3">
          <Chat agentId="open-gen-ui" />
        </div>
      </div>
    </CopilotKit>
  );
  // #endregion doc-basic
}

type LogEntry = { at: string; name: string; args: unknown; result: unknown };

function AdvancedDemo() {
  const [log, setLog] = useState<LogEntry[]>([]);
  // HARNESS GLUE: wrap the doc's handlers so each host call is visible.
  const sandboxFunctions = useMemo(
    () =>
      openGenUiSandboxFunctions.map((fn) => ({
        ...fn,
        handler: async (args: { expression: string } & { message: string }) => {
          const result = await (fn.handler as (a: typeof args) => Promise<unknown>)(args);
          setLog((l) => [...l, { at: new Date().toLocaleTimeString(), name: fn.name, args, result }]);
          return result;
        },
      })),
    [],
  );
  const openGenUiSandboxFunctionsWithLog = sandboxFunctions;

  return (
    <div className="grid h-full grid-cols-1 md:grid-cols-[1fr_280px]">
      <div className="min-h-0">
        {/* #region doc-advanced */}
        {/* Pass the sandbox-function array on the `openGenerativeUI` provider prop.
            The built-in `OpenGenerativeUIActivityRenderer` wires these as callable
            remotes inside the agent-authored iframe. */}
        <CopilotKit
          runtimeUrl="/api/copilotkit-ogui"
          agent="open-gen-ui-advanced"
          openGenerativeUI={{ sandboxFunctions: openGenUiSandboxFunctionsWithLog }}
        >
          <div className="flex justify-center items-center h-full w-full">
            <div className="h-full w-full max-w-4xl">
              <Chat agentId="open-gen-ui-advanced" />
            </div>
          </div>
        </CopilotKit>
        {/* #endregion doc-advanced */}
      </div>
      <aside className="overflow-y-auto border-l border-slate-200 p-3 text-xs dark:border-slate-800">
        <h2 className="mb-2 font-semibold">Host log (sandbox → host calls)</h2>
        {log.length === 0 ? (
          <p data-testid="host-log-empty" className="italic text-slate-400">No sandbox function calls yet.</p>
        ) : (
          <ul data-testid="host-log" className="space-y-2">
            {log.map((e, i) => (
              <li key={i} data-testid="host-log-entry" data-fn={e.name} className="rounded border border-slate-200 p-2 font-mono dark:border-slate-700">
                <div className="font-semibold">{e.at} · {e.name}</div>
                <div>args: {JSON.stringify(e.args)}</div>
                <div>→ {JSON.stringify(e.result)}</div>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}

function Demo() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"basic" | "advanced">(params.get("tab") === "advanced" ? "advanced" : "basic");
  return (
    <div className="flex h-full flex-col">
      <div className="flex gap-2 px-4 py-2 text-xs">
        {(["basic", "advanced"] as const).map((t) => (
          <button
            key={t}
            data-testid={`tab-${t}`}
            onClick={() => setTab(t)}
            className={`rounded-full border px-3 py-1 ${tab === t ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950" : "border-slate-300 text-slate-600"}`}
          >
            {t === "basic" ? "Minimal (open-gen-ui)" : "Sandbox functions (open-gen-ui-advanced)"}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1">{tab === "basic" ? <BasicDemo /> : <AdvancedDemo />}</div>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/open-generative-ui" subtitle="runtime: /api/copilotkit-ogui · openGenerativeUI enabled">
      <Suspense>
        <Demo />
      </Suspense>
    </DemoFrame>
  );
}
