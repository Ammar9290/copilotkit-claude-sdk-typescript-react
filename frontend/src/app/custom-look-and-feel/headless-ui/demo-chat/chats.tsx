"use client";

import {
  useAgent,
  useCopilotKit,
  useFrontendTool,
} from "@copilotkit/react-core/v2";
import { useState } from "react";
import { z } from "zod";

import { AssistantBubble, UserBubble } from "./message-assistant";
import { MessageList } from "./message-list";
import { createMessageId } from "./ui-shims";

/** HARNESS: the composer markup (the page publishes `send`, not the form). */
function Composer({
  value,
  onChange,
  onSend,
  disabled,
  testid,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  disabled: boolean;
  testid: string;
}) {
  return (
    <form
      className="flex shrink-0 gap-2 border-t border-slate-200 p-3 dark:border-slate-800"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      <input
        data-testid={`${testid}-input`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Your own composer…"
        className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <button
        data-testid={`${testid}-send`}
        type="submit"
        disabled={disabled}
        className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
      >
        Send
      </button>
    </form>
  );
}

// #region simple
/** DOC "Minimal example" — headless-simple/chat.tsx. */
export function SimpleChat() {
  const { agent } = useAgent({ agentId: "headless-simple" });
  const { copilotkit } = useCopilotKit();
  const [input, setInput] = useState("");

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || agent.isRunning) return;
    agent.addMessage({
      id: createMessageId(),
      role: "user",
      content: trimmed,
    });
    setInput("");
    void copilotkit.runAgent({ agent }).catch((err) => {
      // The Headless Simple demo is the canonical "two hooks, your
      // design system" example users copy-paste as a starting point.
      // Silently swallowing errors here would model broken practice;
      // log so a network failure / runtime error / transport disconnect
      // surfaces in the console for the developer.
      console.error(
        "[claude-sdk-typescript:headless-simple] runAgent failed",
        err,
      );
    });
  };

  // HARNESS: `visible` is used by the page but never defined — the user and
  // assistant messages that carry text.
  const visible = agent.messages.filter(
    (m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content,
  ) as { id: string; role: "user" | "assistant"; content: string }[];

  return (
    <div className="flex h-full flex-col" data-testid="headless-simple">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {visible.map((m) =>
          m.role === "user" ? (
            <UserBubble key={m.id} content={m.content} />
          ) : (
            <AssistantBubble key={m.id} content={m.content} />
          ),
        )}
        {agent.isRunning && <p className="animate-pulse text-xs text-slate-500">Running…</p>}
      </div>
      <Composer
        testid="headless-simple"
        value={input}
        onChange={setInput}
        onSend={() => send(input)}
        disabled={agent.isRunning}
      />
    </div>
  );
}
// #endregion simple

// #region complete
/**
 * DOC "Complete example" — the MessageList over useAgent. The page asks you to
 * check it with "the weather in Tokyo" but never publishes the weather tool,
 * so `get_weather` below is HARNESS: a frontend tool with a `render`, which is
 * one of the registrations `useRenderToolCall` resolves.
 */
export function CompleteChat() {
  const { agent } = useAgent({ agentId: "headless-complete" });
  const { copilotkit } = useCopilotKit();
  const [input, setInput] = useState("");

  useFrontendTool({
    name: "get_weather",
    description: "Get the current weather for a city.",
    agentId: "headless-complete",
    parameters: z.object({ city: z.string() }),
    handler: async ({ city }) =>
      JSON.stringify({ city, tempC: 21, conditions: "Partly cloudy" }),
    render: ({ args, status, result }) => (
      <div
        data-testid="headless-weather-card"
        data-status={status}
        className="rounded-lg border border-sky-300 bg-sky-50 p-3 text-sm text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100"
      >
        <p className="font-semibold">☀ Weather · {args?.city ?? "…"}</p>
        <p className="text-xs">status: {status}</p>
        {result && <p className="mt-1 font-mono text-xs">{String(result)}</p>}
      </div>
    ),
  });

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || agent.isRunning) return;
    agent.addMessage({ id: createMessageId(), role: "user", content: trimmed });
    setInput("");
    void copilotkit.runAgent({ agent }).catch((err) => {
      console.error("[headless-complete] runAgent failed", err);
    });
  };

  return (
    <div className="flex h-full flex-col" data-testid="headless-complete">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <MessageList messages={agent.messages} />
        {agent.isRunning && <p className="animate-pulse text-xs text-slate-500">Running…</p>}
      </div>
      <Composer
        testid="headless-complete"
        value={input}
        onChange={setInput}
        onSend={() => send(input)}
        disabled={agent.isRunning}
      />
    </div>
  );
}
// #endregion complete
