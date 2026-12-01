"use client";

import { useState } from "react";
import {
  CopilotChat,
  CopilotChatToolCallsView,
  useAgent,
  useComponent,
  useCopilotKit,
} from "@copilotkit/react-core/v2";
import type { AssistantMessage } from "@ag-ui/core";

import { DemoFrame } from "@/components/demo-frame";

import { BarChart, barChartPropsSchema } from "../bar-chart";

const AGENT_ID = "gen-ui-tool-based"; // harness glue: the doc's demo id

/** Registers the component as a tool — the doc's `useComponent` call, verbatim. */
function BarChartTool() {
  // #region doc-use-component
  useComponent({
    name: "render_bar_chart",
    description: "Display a bar chart with labeled numeric values.",
    parameters: barChartPropsSchema,
    render: BarChart,
  });
  // #endregion doc-use-component
  return null;
}

/**
 * "Rendering in a headless chat": a hand-rolled message list. Tool calls only
 * render because each assistant message goes through the doc's
 * `<CopilotChatToolCallsView message={...} messages={...} />`. The input/send
 * plumbing is harness glue.
 */
function HeadlessChat() {
  const { agent } = useAgent({ agentId: AGENT_ID });
  const { copilotkit } = useCopilotKit();
  const [text, setText] = useState("");
  const allMessages = agent.messages;

  const send = async () => {
    if (!text.trim()) return;
    agent.addMessage({ id: crypto.randomUUID(), role: "user", content: text });
    setText("");
    await copilotkit.runAgent({ agent });
  };

  return (
    <div data-testid="headless-chat" className="flex h-full flex-col">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {allMessages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} data-testid="headless-user-message" className="ml-auto max-w-[80%] rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white">
              {typeof m.content === "string" ? m.content : "[content]"}
            </div>
          ) : m.role === "assistant" ? (
            <div key={m.id} data-testid="headless-assistant" className="max-w-[90%] text-sm">
              {m.content && <p className="whitespace-pre-wrap">{m.content}</p>}
              {/* #region doc-tool-calls-view */}
              <CopilotChatToolCallsView message={m as AssistantMessage} messages={allMessages} />
              {/* #endregion doc-tool-calls-view */}
            </div>
          ) : null,
        )}
        {agent.isRunning && <p className="text-xs text-slate-400">agent is running…</p>}
      </div>
      <form
        className="flex gap-2 border-t border-slate-200 p-3 dark:border-slate-800"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          data-testid="headless-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask for a bar chart…"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <button data-testid="headless-send" className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white">
          Send
        </button>
      </form>
    </div>
  );
}

export default function Page() {
  const [tab, setTab] = useState<"chat" | "headless">("chat");
  return (
    <DemoFrame parentPath="/generative-ui/tool-based" subtitle={`agent: ${AGENT_ID}`}>
      <BarChartTool />
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col">
        <div className="flex gap-2 px-4 pt-2 text-xs">
          {(["chat", "headless"] as const).map((t) => (
            <button
              key={t}
              data-testid={`tab-${t}`}
              onClick={() => setTab(t)}
              className={`rounded-full border px-3 py-1 ${tab === t ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950" : "border-slate-300 text-slate-600"}`}
            >
              {t === "chat" ? "<CopilotChat />" : "Headless + CopilotChatToolCallsView"}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1">
          {tab === "chat" ? <CopilotChat agentId={AGENT_ID} /> : <HeadlessChat />}
        </div>
      </div>
    </DemoFrame>
  );
}
