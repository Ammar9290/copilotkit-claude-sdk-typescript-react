"use client";

import {
  CopilotChat,
  CopilotKit,
  useAgent,
  useAgentContext,
  useFrontendTool,
} from "@copilotkit/react-core/v2";
import { useState } from "react";
import { z } from "zod";

import { EventList, useEventCapture } from "@/components/backend-runtime/event-stream";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /backend/custom-agent —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-agent
 *
 * One provider on this page's runtime, an agent picker (one entry per doc
 * sample, see ../agents.ts), the chat, and the raw AG-UI events. The provider
 * carries the doc's `properties={{ model, temperature }}` (forwardedProps).
 * Harness glue: one frontend tool and one context entry, so the "With Tools"
 * and "With System Prompt, Context, and State" samples have something to see.
 */
const AGENTS: { id: string; label: string; prompt: string }[] = [
  { id: "aisdk-quickstart", label: "Quick Start · AI SDK", prompt: "Say hello in five words." },
  { id: "tanstack-quickstart", label: "Quick Start · TanStack AI", prompt: "Say hello in five words." },
  { id: "custom-quickstart", label: "Quick Start · Custom (fetch → mock LLM)", prompt: "hello there" },
  { id: "async-factory", label: "Async factory (vault key)", prompt: "Say hello in five words." },
  { id: "aisdk-tools", label: "With Tools · AI SDK (frontend tool)", prompt: "Highlight the city Lisbon." },
  { id: "tanstack-tools", label: "With Tools · TanStack (getWeather + frontend)", prompt: "What's the weather in Paris?" },
  { id: "custom-tools", label: "With Tools · Custom (yielded tool events)", prompt: "weather?" },
  { id: "aisdk-reasoning", label: "Reasoning · AI SDK (claude-sonnet-4-6)", prompt: "Think it through: is 391 prime?" },
  { id: "tanstack-reasoning", label: "Reasoning · TanStack (claude-sonnet-4-6)", prompt: "Think it through: is 391 prime?" },
  { id: "aisdk-context", label: "Context & state · AI SDK", prompt: "What is my favourite city, per the context?" },
  { id: "tanstack-context", label: "Context & state · TanStack", prompt: "What is my favourite city, per the context?" },
  { id: "aisdk-props", label: "forwardedProps · AI SDK", prompt: "Say hello in five words." },
  { id: "tanstack-props", label: "forwardedProps · TanStack", prompt: "Say hello in five words." },
];

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/custom-agent" subtitle="runtime: /api/copilotkit-custom-agent">
      {/* #region provider */}
      <CopilotKit
        runtimeUrl="/api/copilotkit-custom-agent"
        properties={{ model: "openai/gpt-6-luna", temperature: 0.3 }}
        enableInspector={nestedInspectorSetting}
      >
        <Demo />
      </CopilotKit>
      {/* #endregion provider */}
    </DemoFrame>
  );
}

function Demo() {
  const [agentId, setAgentId] = useState(AGENTS[0].id);
  const [highlighted, setHighlighted] = useState<string | null>(null);

  // Harness: a frontend tool for the "With Tools" samples.
  useFrontendTool({
    name: "highlightCity",
    description: "Highlight a city in the app UI.",
    parameters: z.object({ city: z.string() }),
    handler: async ({ city }) => {
      setHighlighted(city);
      return `highlighted ${city}`;
    },
  });
  // Harness: context for the "With System Prompt, Context, and State" samples.
  useAgentContext({ description: "User's favourite city", value: "Reykjavik" });

  const current = AGENTS.find((a) => a.id === agentId)!;

  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_1fr]">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-3 py-2 text-xs dark:border-slate-800">
        <label className="flex items-center gap-2">
          sample
          <select
            data-testid="agent-picker"
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className="rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          >
            {AGENTS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <span className="text-slate-500">
          try: <code>{current.prompt}</code>
        </span>
        <span data-testid="highlighted-city" className="ml-auto rounded bg-amber-100 px-2 py-0.5 text-amber-900">
          highlightCity: {highlighted ?? "—"}
        </span>
      </div>
      <Pane key={agentId} agentId={agentId} />
    </div>
  );
}

function Pane({ agentId }: { agentId: string }) {
  const { agent } = useAgent({ agentId });
  const { events, clear } = useEventCapture(agent);
  return (
    <div className="grid min-h-0 lg:grid-cols-2">
      <div className="min-h-0 border-r border-slate-200 dark:border-slate-800">
        <CopilotChat agentId={agentId} className="h-full" />
      </div>
      <EventList events={events} onClear={clear} />
    </div>
  );
}
