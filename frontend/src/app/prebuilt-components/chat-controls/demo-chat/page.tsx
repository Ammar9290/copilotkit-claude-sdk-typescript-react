"use client";

import { useEffect, useRef, useState } from "react";
import {
  CopilotChatConfigurationProvider,
  CopilotPopup,
  CopilotSidebar,
  useCopilotChatConfiguration,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

import { analytics, useTrackedEvents } from "./analytics";

/**
 * Open, close, and feedback — every snippet on the page, each wired live.
 * https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/chat-controls
 *
 *  1. `Layout` — the controlled pattern (`open` + `onOpenChange` on a
 *     `<CopilotSidebar>`, opened from a button outside the chat). Also carries
 *     the doc's `messageView.assistantMessage.onThumbsUp/onThumbsDown` snippet,
 *     which the doc says works on the sidebar too.
 *  2. `OpenChatButton` + the toggle variant — `useCopilotChatConfiguration()`
 *     `.setModalOpen`, rendered OUTSIDE the popup but inside the
 *     `<CopilotChatConfigurationProvider isModalDefaultOpen={false}>` the doc's
 *     callout prescribes for that case.
 *  3. A probe: the same `OpenChatButton` with no chat-configuration provider
 *     above it — the doc says it renders nothing there.
 *
 * Harness glue: `agentId="chat-controls"` on both surfaces (the doc uses the
 * provider's agent), the `analytics` stand-in (./analytics.ts), the
 * event log and probe readouts, `data-testid`s, and the popup's `defaultOpen`
 * (the doc's `defaultOpen={false}` snippet, applied to the popup so the
 * sidebar can stay controlled).
 */
const AGENT_ID = "chat-controls";

// #region controlled
function Layout() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <>
      <nav>
        <button data-testid="controlled-open-button" onClick={() => setChatOpen(true)}>
          Ask the assistant
        </button>
      </nav>

      <CopilotSidebar
        agentId={AGENT_ID /* harness glue */}
        open={chatOpen}
        onOpenChange={setChatOpen}
        messageView={{
          assistantMessage: {
            onThumbsUp: (message) => {
              analytics.track("feedback", { messageId: message.id, value: "up" });
            },
            onThumbsDown: (message) => {
              analytics.track("feedback", { messageId: message.id, value: "down" });
            },
          },
        }}
      />
      {/* harness readout of the controlled state */}
      <p className="mt-2 text-xs text-slate-500">
        chatOpen = <code data-testid="controlled-state">{String(chatOpen)}</code>
      </p>
    </>
  );
}
// #endregion controlled

// #region open-chat-button
function OpenChatButton() {
  const config = useCopilotChatConfiguration();

  // setModalOpen is only present when a provider in the tree owns modal state
  // (the prebuilt CopilotPopup / CopilotSidebar create it for you).
  if (!config?.setModalOpen) return null;

  return (
    <button data-testid="config-open-button" onClick={() => config.setModalOpen(true)}>
      Ask the assistant
    </button>
  );
}

function ToggleChatButton() {
  const config = useCopilotChatConfiguration();
  if (!config) return null; // harness glue: the doc's toggle snippet assumes `config`
  return (
    <button data-testid="config-toggle-button" onClick={() => config.setModalOpen(!config.isModalOpen)}>
      {config.isModalOpen ? "Close chat" : "Open chat"}
    </button>
  );
}
// #endregion open-chat-button

/** Harness probe: does OpenChatButton render anything with no provider above it? */
function UnwrappedProbe() {
  const ref = useRef<HTMLSpanElement>(null);
  const [rendered, setRendered] = useState<boolean | null>(null);
  useEffect(() => {
    setRendered((ref.current?.childElementCount ?? 0) > 0);
  }, []);
  return (
    <div className="text-sm">
      <span ref={ref}>
        <OpenChatButton />
      </span>
      <p className="text-xs text-slate-500">
        OpenChatButton with no chat-configuration provider rendered:{" "}
        <code data-testid="unwrapped-probe">
          {rendered === null ? "…" : rendered ? "a button" : "nothing"}
        </code>
      </p>
    </div>
  );
}

function FeedbackLog() {
  const events = useTrackedEvents();
  return (
    <div>
      <h2 className="text-sm font-semibold">analytics.track calls</h2>
      {events.length === 0 ? (
        <p className="mt-1 text-sm italic text-slate-500" data-testid="feedback-empty">
          None yet — rate an assistant reply in the sidebar.
        </p>
      ) : (
        <ul className="mt-1 space-y-1" data-testid="feedback-log">
          {events.map((e, i) => (
            <li
              key={i}
              data-testid="feedback-entry"
              data-value={String(e.props.value)}
              className="font-mono text-xs"
            >
              {e.event} · {String(e.props.value)} · {String(e.props.messageId)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const card =
  "rounded-lg border border-slate-200 p-4 dark:border-slate-800 [&_button]:rounded-md [&_button]:bg-[var(--accent)] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:font-medium [&_button]:text-white";

type Tab = "controlled" | "context";

export default function Page() {
  // Harness glue: one chat surface mounted at a time. With both mounted under
  // the same <CopilotKit>, their modal states couple through the root chat
  // configuration and the test stops isolating either pattern.
  const [tab, setTab] = useState<Tab>("controlled");
  const tabBtn = (t: Tab, label: string) => (
    <button
      data-testid={`tab-${t}`}
      data-active={tab === t}
      onClick={() => setTab(t)}
      className={`rounded-md px-3 py-1.5 text-sm font-medium ${
        tab === t ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900" : "border border-slate-300 dark:border-slate-700"
      }`}
    >
      {label}
    </button>
  );

  return (
    <DemoFrame parentPath="/prebuilt-components/chat-controls" subtitle={`agent: ${AGENT_ID}`}>
      <div className="h-full space-y-4 overflow-y-auto p-6">
        <div className="flex gap-2">
          {tabBtn("controlled", "1 · open / onOpenChange + feedback (sidebar)")}
          {tabBtn("context", "2 · setModalOpen from outside (popup)")}
        </div>

        {tab === "controlled" && (
          <section className={card} data-testid="section-controlled">
            <h2 className="mb-2 text-sm font-semibold">1 · Controlled sidebar (open / onOpenChange) + thumbs feedback</h2>
            <Layout />
          </section>
        )}

        {tab === "context" && (
          <section className={card} data-testid="section-config">
            <h2 className="mb-2 text-sm font-semibold">
              2 · useCopilotChatConfiguration().setModalOpen — button outside the popup
            </h2>
            <CopilotChatConfigurationProvider isModalDefaultOpen={false}>
              <div className="flex gap-2">
                <OpenChatButton />
                <ToggleChatButton />
              </div>
              <CopilotPopup agentId={AGENT_ID} defaultOpen={false} />
            </CopilotChatConfigurationProvider>
          </section>
        )}

        <section className={card} data-testid="section-probe">
          <h2 className="mb-2 text-sm font-semibold">3 · Probe: OpenChatButton with no provider</h2>
          <UnwrappedProbe />
        </section>

        <section className={card}>
          <FeedbackLog />
        </section>
      </div>
    </DemoFrame>
  );
}
