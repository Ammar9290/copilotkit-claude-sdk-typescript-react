"use client";

import {
  CopilotChat,
  CopilotChatReasoningMessage,
  CopilotKit,
} from "@copilotkit/react-core/v2";
import { useState } from "react";

import { ReasoningBlock } from "@/app/generative-ui/reasoning/demo-chat/reasoning-block";
import {
  useReasoningCustomSuggestions,
  useReasoningDefaultSuggestions,
} from "@/components/chat-custom/reasoning-suggestions";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

// #region slots
// DOC "Custom Header", verbatim (+ harness testid).
function CustomHeader({
  isOpen,
  label,
  hasContent,
  isStreaming,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  isOpen?: boolean;
  label?: string;
  hasContent?: boolean;
  isStreaming?: boolean;
}) {
  return (
    <button
      data-testid="reasoning-custom-header"
      className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium"
      {...props}
    >
      {isStreaming ? "🧠" : "💡"}
      <span>{label}</span>
      {hasContent && (
        <span className="ml-auto text-xs">{isOpen ? "Hide" : "Show"}</span>
      )}
    </button>
  );
}

// DOC "Custom Content", verbatim (+ harness testid).
function CustomContent({
  isStreaming,
  hasContent,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  isStreaming?: boolean;
  hasContent?: boolean;
}) {
  if (!hasContent && !isStreaming) return null;

  return (
    <div data-testid="reasoning-custom-content" className="px-4 pb-3 text-sm text-gray-500 font-mono" {...props}>
      {children}
      {isStreaming && <span className="animate-pulse ml-1">▊</span>}
    </div>
  );
}
// #endregion slots

// #region render-prop
// DOC "Render-Prop Children", verbatim (+ harness testid).
function MyReasoningLayout(props: React.ComponentProps<typeof CopilotChatReasoningMessage>) {
  return (
    <CopilotChatReasoningMessage {...props}>
      {({ header, toggle }) => (
        <div className="rounded-lg border bg-yellow-50 my-2" data-testid="reasoning-render-prop">
          {header}
          {toggle}
        </div>
      )}
    </CopilotChatReasoningMessage>
  );
}
// #endregion render-prop

const TABS = [
  { id: "default", label: "Default card", agent: "reasoning-default" },
  { id: "slots", label: "header + contentView slots", agent: "reasoning-default" },
  { id: "custom", label: "Fully custom (ReasoningBlock)", agent: "reasoning-custom" },
  { id: "render-prop", label: "Render-prop children", agent: "reasoning-default" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// #region variants
// HARNESS: the doc's default demo seeds suggestions from its Chat().
function DefaultSuggestions() {
  useReasoningDefaultSuggestions();
  return null;
}

function Chat({ tab }: { tab: TabId }) {
  switch (tab) {
    case "default":
      // DOC "Default Behavior": no extra props.
      return <CopilotChat agentId="reasoning-default" className="h-full rounded-2xl" />;
    case "slots":
      // DOC "Customizing the Reasoning Message".
      return (
        <CopilotChat
          agentId="reasoning-default"
          messageView={{
            reasoningMessage: {
              header: CustomHeader,
              contentView: CustomContent,
            },
          }}
        />
      );
    case "custom":
      return <CustomChat />;
    case "render-prop":
      return (
        <CopilotChat
          agentId="reasoning-default"
          messageView={{
            reasoningMessage: MyReasoningLayout as typeof CopilotChatReasoningMessage,
          }}
        />
      );
  }
}

// DOC "Fully Custom Reasoning Message" — reasoning-custom Chat().
function CustomChat() {
  useReasoningCustomSuggestions();
  return (
    <CopilotChat
      agentId="reasoning-custom"
      className="h-full rounded-2xl"
      messageView={{
        reasoningMessage:
          ReasoningBlock as unknown as typeof CopilotChatReasoningMessage,
      }}
    />
  );
}
// #endregion variants

export default function Page() {
  const [tab, setTab] = useState<TabId>("slots");
  const agent = TABS.find((t) => t.id === tab)!.agent;
  return (
    <DemoFrame parentPath="/custom-look-and-feel/reasoning-messages" subtitle={`agent: ${agent}`}>
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col">
        <nav className="flex shrink-0 flex-wrap gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              data-testid={`reasoning-tab-${t.id}`}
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
        {/* DOC: each demo mounts its own <CopilotKit agent=…>; keyed per tab
            so every variant starts from an empty thread. */}
        <div className="min-h-0 flex-1">
          <CopilotKit
            key={tab}
            runtimeUrl="/api/copilotkit"
            agent={agent}
            enableInspector={nestedInspectorSetting}
          >
            {tab !== "custom" && <DefaultSuggestions />}
            <Chat tab={tab} />
          </CopilotKit>
        </div>
      </div>
    </DemoFrame>
  );
}
