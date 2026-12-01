"use client";

/**
 * /generative-ui/components live demo — the page's step 3 ("Turn on
 * generative UI", React tab): `providers.tsx` + `page.tsx` folded into one
 * client component.
 *
 * Harness glue (everything outside `#region doc`):
 *  - the doc wraps the whole app layout; here the provider is nested in this
 *    route only, because `generativeUI` is per-provider and the app-wide one
 *    must not hand the standard catalog to every other route's agent;
 *  - `runtimeUrl` is `/api/copilotkit-components` (the doc's `/api/copilotkit`
 *    is the shared runtime);
 *  - a section switcher picks the agent: `default` is the doc's TanStack
 *    BuiltInAgent (OpenAI), `gen-ui-components` is the Claude Agent SDK agent
 *    ("already have CopilotKit running? do step 3 only"). Switching remounts
 *    the provider so each section starts from an empty thread.
 */
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

// #region doc
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2";
import { standardUI } from "@copilotkit/react-core/v2/generative-ui";
import "@copilotkit/react-core/v2/styles.css";

export function Providers({
  children,
  agentId,
}: {
  children: React.ReactNode;
  /** Harness glue: which runtime agent this section talks to. */
  agentId: string;
}) {
  return (
    <CopilotKitProvider
      runtimeUrl="/api/copilotkit-components"
      generativeUI={{ ui: standardUI }}
      // Harness glue below: section's agent + inspector ownership.
      agentId={agentId}
      enableInspector={nestedInspectorSetting}
    >
      {children}
    </CopilotKitProvider>
  );
}

export function Chat({ agentId }: { agentId: string }) {
  // The doc's page is `<CopilotChat />`; `agentId` + className are harness glue.
  return <CopilotChat agentId={agentId} className="h-full" />;
}
// #endregion doc

const SECTIONS = [
  {
    id: "default",
    label: "Try it — TanStack BuiltInAgent (OpenAI gpt-6-luna)",
    note: "Doc steps 2 + 3 verbatim: the runtime's `default` agent is the published BuiltInAgent.",
  },
  {
    id: "gen-ui-components",
    label: "Step 3 only — Claude Agent SDK agent",
    note: "Existing Claude agent, runtime unchanged: the provider's catalog alone gives the run `render_ui` and the guide.",
  },
] as const;

export default function Page() {
  const [section, setSection] = useState<(typeof SECTIONS)[number]["id"]>("default");
  const current = SECTIONS.find((s) => s.id === section)!;

  return (
    <DemoFrame parentPath="/generative-ui/components" subtitle={`agent: ${section} · ui: standardUI`}>
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              data-testid={`components-section-${s.id}`}
              aria-pressed={s.id === section}
              onClick={() => setSection(s.id)}
              className={`rounded-full border px-3 py-1 ${
                s.id === section
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              {s.label}
            </button>
          ))}
          <span className="text-slate-500">{current.note}</span>
        </div>
        <div className="min-h-0 flex-1" data-testid="components-chat">
          <Providers key={section} agentId={section}>
            <Chat agentId={section} />
          </Providers>
        </div>
      </div>
    </DemoFrame>
  );
}
