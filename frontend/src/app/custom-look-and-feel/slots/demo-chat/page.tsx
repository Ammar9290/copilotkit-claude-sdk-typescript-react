"use client";

import { CopilotChat } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";

import {
  ChatSlotsTeachingExtracts,
  CustomMessageViewSlot,
  CustomToolCallsView,
  CustomToolbar,
  CustomUserMessage,
} from "./slot-overrides";

const AGENT_ID = "chat-slots";

/** HARNESS: one tab per section of the Slots page, each a fresh <CopilotChat>. */
const TABS = [
  { id: "showcase", label: "Welcome / assistant / disclaimer" },
  { id: "tailwind", label: "Tailwind classes" },
  { id: "props", label: "Props override" },
  { id: "custom", label: "Custom messageView" },
  { id: "nested", label: "Nested slots" },
  { id: "labels", label: "Labels" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// #region variants
function Variant({ tab }: { tab: TabId }) {
  const { welcomeScreen, messageView, input } = ChatSlotsTeachingExtracts();

  switch (tab) {
    case "showcase":
      // DOC: the chat-slots demo — the three extracted overrides wired in.
      return (
        <CopilotChat
          agentId={AGENT_ID}
          welcomeScreen={welcomeScreen}
          messageView={messageView}
          input={input}
        />
      );
    case "tailwind":
      // DOC "Tailwind Classes", verbatim.
      return (
        <CopilotChat
          agentId={AGENT_ID}
          messageView="bg-gray-50 dark:bg-gray-900 p-4"
          input="border-2 border-blue-400 rounded-xl"
        />
      );
    case "props":
      // DOC "Props Override", verbatim.
      return (
        <CopilotChat
          agentId={AGENT_ID}
          messageView={{
            className: "my-custom-messages",
            // DOC DISCREPANCY (README §9): the page's own props-override sample
            // fails type-checking in 1.89 — '"data-testid"' does not exist in
            // the messageView slot type (TS2353). Kept verbatim.
            // @ts-expect-error see above
            "data-testid": "message-view",
          }}
          input={{ autoFocus: true }}
        />
      );
    case "custom":
      // DOC "Custom Components", verbatim.
      return <CopilotChat agentId={AGENT_ID} messageView={CustomMessageViewSlot} />;
    case "nested":
      // DOC "Two levels deep" (toolbar, userMessage) + "One toolbar button"
      // (copyButton, inline as published) + "Tool calls" (toolCallsView).
      return (
        <CopilotChat
          agentId={AGENT_ID}
          messageView={{
            assistantMessage: {
              toolbar: CustomToolbar,
              copyButton: ({ onClick }) => (
                <button onClick={onClick} data-testid="slot-copy-button">Copy</button>
              ),
              toolCallsView: CustomToolCallsView,
            },
            userMessage: CustomUserMessage,
          }}
        />
      );
    case "labels":
      // DOC "Labels", verbatim.
      return (
        <CopilotChat
          agentId={AGENT_ID}
          labels={{
            chatInputPlaceholder: "Ask your agent anything...",
            welcomeMessageText: "How can I help you today?",
            chatDisclaimerText: "AI responses may be inaccurate.",
          }}
        />
      );
  }
}
// #endregion variants

export default function Page() {
  const [tab, setTab] = useState<TabId>("showcase");
  return (
    <DemoFrame parentPath="/custom-look-and-feel/slots" subtitle={`agent: ${AGENT_ID}`}>
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col">
        <nav className="flex shrink-0 flex-wrap gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              data-testid={`slots-tab-${t.id}`}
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
