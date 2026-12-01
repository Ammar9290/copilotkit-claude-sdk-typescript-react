"use client";

import { CopilotChat } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";

// HARNESS: the page assigns `my-link` / `my-heading` classes but never styles
// them; this file gives them a loud look so the override is visible.
import "./markdown-demo.css";

const AGENT_ID = "markdown-rendering";

const TABS = [
  { id: "components", label: "components map (a, h2)" },
  { id: "classes", label: "class string" },
  { id: "replace", label: "replace renderer" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// #region replace
// DOC "Replace the renderer", verbatim (+ a harness testid).
const PlainText = ({ content }: { content: string }) => (
  <pre className="whitespace-pre-wrap" data-testid="markdown-plain-text">
    {content}
  </pre>
);
// #endregion replace

// #region variants
function Variant({ tab }: { tab: TabId }) {
  switch (tab) {
    case "components":
      // DOC "Restyle individual HTML tags", verbatim.
      return (
        <CopilotChat
          agentId={AGENT_ID}
          messageView={{
            assistantMessage: {
              markdownRenderer: {
                components: {
                  a: ({ node, children, ...props }) => (
                    <a {...props} className="my-link">
                      {children}
                    </a>
                  ),
                  h2: ({ node, children, ...props }) => (
                    <h2 {...props} className="my-heading">
                      {children}
                    </h2>
                  ),
                },
              },
            },
          }}
        />
      );
    case "classes":
      // DOC "Restyle the whole markdown block", verbatim.
      return (
        <CopilotChat
          agentId={AGENT_ID}
          messageView={{
            assistantMessage: { markdownRenderer: "text-sm leading-7" },
          }}
        />
      );
    case "replace":
      return (
        <CopilotChat
          agentId={AGENT_ID}
          messageView={{ assistantMessage: { markdownRenderer: PlainText } }}
        />
      );
  }
}
// #endregion variants

export default function Page() {
  const [tab, setTab] = useState<TabId>("components");
  return (
    <DemoFrame parentPath="/custom-look-and-feel/markdown" subtitle={`agent: ${AGENT_ID}`}>
      <div className="md-demo-scope mx-auto flex h-full w-full max-w-4xl flex-col">
        <nav className="flex shrink-0 flex-wrap gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              data-testid={`markdown-tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                tab === t.id
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="min-h-0 flex-1" key={tab}>
          <Variant tab={tab} />
        </div>
      </div>
    </DemoFrame>
  );
}
