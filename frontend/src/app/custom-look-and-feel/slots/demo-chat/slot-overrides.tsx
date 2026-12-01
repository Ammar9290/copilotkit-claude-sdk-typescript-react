"use client";

/**
 * Slot overrides from the Slots page.
 *
 * The page's teaching extract `declare`s `CustomWelcomeScreen`,
 * `CustomAssistantMessage` and `CustomDisclaimer` as opaque ComponentTypes and
 * never publishes their bodies, so those three bodies are HARNESS — minimal
 * components whose only job is to make each override visible. The cast-and-wire
 * code (`ChatSlotsTeachingExtracts`) and every other snippet here are the doc's.
 */
import type { ComponentType, ReactNode } from "react";
import {
  CopilotChatAssistantMessage,
  CopilotChatInput,
  CopilotChatMessageView,
  CopilotChatToolCallsView,
  CopilotChatUserMessage,
  CopilotChatView,
  type CopilotChatMessageViewProps,
  type CopilotChatToolCallsViewProps,
} from "@copilotkit/react-core/v2";

// ── HARNESS bodies for the three declared components ───────────────────────

function Badge({ children, className }: { children: string; className: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * The welcome screen is the whole chat while it is empty, and it is handed the
 * composer and suggestions as pre-bound elements. The doc says its version
 * "still renders the default input and suggestions" — so it places both.
 */
function CustomWelcomeScreenImpl({
  input,
  suggestionView,
}: {
  input?: ReactNode;
  suggestionView?: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-4">
      <div
        data-testid="slot-welcome-screen"
        className="rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-8 text-center text-white shadow-lg"
      >
        <Badge className="bg-black/30">welcomeScreen slot</Badge>
        <p className="mt-3 text-lg font-bold">Custom empty state</p>
        <p className="mt-1 text-sm text-white/90">
          Send a message and the assistantMessage slot takes over.
        </p>
      </div>
      {suggestionView}
      {input}
    </div>
  );
}

function CustomAssistantMessageImpl(
  props: React.ComponentProps<typeof CopilotChatAssistantMessage>,
) {
  return (
    <div
      data-testid="slot-assistant-message"
      className="rounded-xl border-2 border-l-8 border-violet-500 bg-violet-50 p-3 shadow-sm dark:border-violet-600 dark:bg-violet-950/50"
    >
      <Badge className="bg-violet-600">assistantMessage slot</Badge>
      <div className="mt-2">
        <CopilotChatAssistantMessage {...props} />
      </div>
    </div>
  );
}

function CustomDisclaimerImpl() {
  return (
    <div className="flex justify-center px-3 pb-2" data-testid="slot-disclaimer">
      <Badge className="bg-teal-700">disclaimer slot — still overridden</Badge>
    </div>
  );
}

const CustomWelcomeScreen = CustomWelcomeScreenImpl as ComponentType;
const CustomAssistantMessage = CustomAssistantMessageImpl as ComponentType;
const CustomDisclaimer = CustomDisclaimerImpl as ComponentType;

// #region teaching-extract
// DOC "What it looks like in code" — slot-overrides.tsx, the three extracts
// joined (the `declare const`s are replaced by the HARNESS bodies above).
export function ChatSlotsTeachingExtracts() {
  const welcomeScreen =
    CustomWelcomeScreen as unknown as typeof CopilotChatView.WelcomeScreen;

  const messageView = {
    assistantMessage:
      CustomAssistantMessage as unknown as typeof CopilotChatAssistantMessage,
  };

  const input = {
    disclaimer:
      CustomDisclaimer as unknown as typeof CopilotChatInput.Disclaimer,
  };
  // HARNESS: the extract stops here; return the three so the page can wire them.
  return { welcomeScreen, messageView, input };
}
// #endregion teaching-extract

// #region custom-components
// DOC "Custom Components" — CustomMessageView, verbatim (+ a harness testid).
export const CustomMessageView = ({ messages, isRunning }: CopilotChatMessageViewProps) => (
  <div className="space-y-4 p-6" data-testid="slot-custom-message-view">
    {messages?.map((msg) => (
      <div key={msg.id} className={msg.role === "user" ? "text-right" : "text-left"}>
        {typeof msg.content === "string" ? msg.content : null}
      </div>
    ))}
    {isRunning && <div className="animate-pulse">Thinking...</div>}
  </div>
);
export const CustomMessageViewSlot = CustomMessageView as typeof CopilotChatMessageView;
// #endregion custom-components

// #region nested
// DOC "Nested Slots" — the page uses CustomToolbar / CustomCopyButton /
// CustomUserMessage without publishing them; these HARNESS bodies are tagged
// so each override is visible.
export function CustomToolbar({ children }: { children?: ReactNode }) {
  return (
    <div
      data-testid="slot-custom-toolbar"
      className="mt-1 flex items-center gap-2 rounded border border-dashed border-sky-500 px-2 py-1 text-xs text-sky-700 dark:text-sky-300"
    >
      <span className="font-semibold">toolbar slot</span>
      {children}
    </div>
  );
}

function CustomUserMessageImpl(
  props: React.ComponentProps<typeof CopilotChatUserMessage>,
) {
  const content = props.message?.content;
  return (
    <div className="flex justify-end" data-testid="slot-custom-user-message">
      <div className="max-w-[80%] rounded-lg bg-emerald-600 px-3 py-2 text-sm text-white">
        <span className="mr-2 rounded bg-black/20 px-1.5 text-[10px] uppercase">
          userMessage slot
        </span>
        {typeof content === "string" ? content : "(non-text content)"}
      </div>
    </div>
  );
}

// The page says to cast a custom component to the slot's own type.
export const CustomUserMessage =
  CustomUserMessageImpl as unknown as typeof CopilotChatUserMessage;

// DOC "Tool calls", verbatim.
export const CustomToolCallsView = (props: CopilotChatToolCallsViewProps) => (
  <div className="rounded-lg border border-dashed p-2">
    <CopilotChatToolCallsView {...props} />
  </div>
);
// #endregion nested
