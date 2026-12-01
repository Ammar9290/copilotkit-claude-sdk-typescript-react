"use client";

import type { CopilotChatReasoningMessage } from "@copilotkit/react-core/v2";
import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2";
import { useState } from "react";

import {
  useReasoningCustomSuggestions,
  useReasoningDefaultSuggestions,
} from "@/components/chat-custom/reasoning-suggestions";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { ReasoningBlock } from "./reasoning-block";

// #region custom
// DOC "Custom reasoning rendering" — reasoning-custom/page.tsx. HARNESS edits:
// `h-screen` → `h-full` (it sits under the DemoFrame bar), the inspector
// setting, and the function names (two demos share one file).
const AGENT_ID = "reasoning-custom";

function ReasoningCustomDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" agent={AGENT_ID} enableInspector={nestedInspectorSetting}>
      <div className="flex justify-center items-center h-full w-full">
        <div className="h-full w-full max-w-4xl">
          <CustomChat />
        </div>
      </div>
    </CopilotKit>
  );
}

function CustomChat() {
  useReasoningCustomSuggestions();
  return (
    <CopilotChat
      agentId={AGENT_ID}
      className="h-full rounded-2xl"
      messageView={{
        reasoningMessage:
          ReasoningBlock as unknown as typeof CopilotChatReasoningMessage,
      }}
    />
  );
}
// #endregion custom

// #region default
// DOC "Default reasoning rendering (zero-config)" — reasoning-default/page.tsx.
const DEFAULT_AGENT_ID = "reasoning-default";

function ReasoningDefaultDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" agent={DEFAULT_AGENT_ID} enableInspector={nestedInspectorSetting}>
      <div className="flex justify-center items-center h-full w-full">
        <div className="h-full w-full max-w-4xl">
          <DefaultChat />
        </div>
      </div>
    </CopilotKit>
  );
}

function DefaultChat() {
  useReasoningDefaultSuggestions();
  return <CopilotChat agentId={DEFAULT_AGENT_ID} className="h-full rounded-2xl" />;
}
// #endregion default

export default function Page() {
  const [tab, setTab] = useState<"custom" | "default">("custom");
  return (
    <DemoFrame parentPath="/generative-ui/reasoning" subtitle={`agent: ${tab === "custom" ? AGENT_ID : DEFAULT_AGENT_ID}`}>
      <div className="flex h-full flex-col">
        <nav className="flex shrink-0 gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
          {(["custom", "default"] as const).map((t) => (
            <button
              key={t}
              type="button"
              data-testid={`reasoning-tab-${t}`}
              onClick={() => setTab(t)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                tab === t
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {t === "custom" ? "Custom ReasoningBlock" : "Default card"}
            </button>
          ))}
        </nav>
        <div className="min-h-0 flex-1">
          {tab === "custom" ? <ReasoningCustomDemo /> : <ReasoningDefaultDemo />}
        </div>
      </div>
    </DemoFrame>
  );
}
