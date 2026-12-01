"use client";

/**
 * /generative-ui/a2ui live demo. One page, a switcher for the page's two
 * setups, plus its "Colors and dark mode" CSS:
 *
 *  A. catalog on the provider: `<CopilotKit a2ui={{ catalog: myCatalog }}>`
 *     against /api/copilotkit-a2ui, a runtime with NO `a2ui` block;
 *  B. runtime only: no catalog on the provider, the runtime has
 *     `a2ui: { injectA2UITool: true }` (/api/copilotkit-a2ui-inject), so the
 *     built-in basic catalog draws.
 *
 * Harness glue: the switcher, the remount per section (`key`), `agent` ids,
 * `enableInspector`, ShowcaseTokens (CSS variables the catalog renderers
 * read) and the two toggles. The `<CopilotKit>` element and the CSS block
 * are the doc's.
 */
import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { ShowcaseTokens } from "@/components/showcase-tokens";
import { nestedInspectorSetting } from "@/lib/inspector";
import { A2UI_CATALOG_AGENT_ID, A2UI_INJECT_AGENT_ID } from "@/lib/agents/genui-declarative";

import { myCatalog } from "../a2ui/catalog";

// #region colors
/** The page's "Colors and dark mode" block, verbatim. */
const A2UI_COLORS_CSS = `
.a2ui-surface {
  --a2ui-color-surface: #fafafa; /* card, modal, chip and button backgrounds */
  --a2ui-color-border: #e5e5e5; /* borders, tab rule, divider */
  --a2ui-color-muted: #737373; /* captions and secondary text */
  --a2ui-color-error: #dc2626; /* validation errors */
  --a2ui-primary-color: #2563eb; /* primary buttons, selected chips, active tab */
}
`;
// #endregion colors

function CatalogOnProvider({ children }: { children: React.ReactNode }) {
  // #region provider-catalog
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-a2ui"
      a2ui={{ catalog: myCatalog }}
      // Harness glue: agent id + inspector ownership.
      agent={A2UI_CATALOG_AGENT_ID}
      enableInspector={nestedInspectorSetting}
    >
      {children}
    </CopilotKit>
  );
  // #endregion provider-catalog
}

function RuntimeOnly({ children }: { children: React.ReactNode }) {
  // No `a2ui` prop: the runtime's `a2ui: { injectA2UITool: true }` does the work.
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-a2ui-inject"
      agent={A2UI_INJECT_AGENT_ID}
      enableInspector={nestedInspectorSetting}
    >
      {children}
    </CopilotKit>
  );
}

const SECTIONS = [
  { id: "catalog", label: "A · catalog on the provider", agent: A2UI_CATALOG_AGENT_ID, Provider: CatalogOnProvider },
  { id: "runtime", label: "B · runtime injectA2UITool, no catalog", agent: A2UI_INJECT_AGENT_ID, Provider: RuntimeOnly },
] as const;

export default function Page() {
  const [section, setSection] = useState<(typeof SECTIONS)[number]["id"]>("catalog");
  const [colors, setColors] = useState(false);
  const [dark, setDark] = useState(false);
  const current = SECTIONS.find((s) => s.id === section)!;
  const { Provider } = current;

  return (
    <DemoFrame parentPath="/generative-ui/a2ui" subtitle={`agent: ${current.agent}`}>
      {colors && <style data-testid="a2ui-colors-css">{A2UI_COLORS_CSS}</style>}
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              data-testid={`a2ui-section-${s.id}`}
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
          <label className="ml-2 flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              data-testid="a2ui-toggle-colors"
              checked={colors}
              onChange={(e) => setColors(e.target.checked)}
            />
            .a2ui-surface color variables
          </label>
          <label className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              data-testid="a2ui-toggle-dark"
              checked={dark}
              onChange={(e) => setDark(e.target.checked)}
            />
            .dark ancestor
          </label>
        </div>
        <div className={`min-h-0 flex-1 ${dark ? "dark bg-slate-950" : ""}`} data-testid="a2ui-chat">
          <ShowcaseTokens className="h-full">
            <Provider key={section}>
              <CopilotChat agentId={current.agent} className="h-full" />
            </Provider>
          </ShowcaseTokens>
        </div>
      </div>
    </DemoFrame>
  );
}
