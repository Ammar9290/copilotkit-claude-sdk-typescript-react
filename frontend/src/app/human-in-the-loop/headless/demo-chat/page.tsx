"use client";

/**
 * /human-in-the-loop/headless demo.
 *
 * The doc page publishes NO code for this framework: its only snippet
 * (region `headless-promise-primitives`) is "missing", and the showcase file
 * behind the Code tab (`../showcase-version.tsx`) does something else — it
 * waits for a CUSTOM `on_interrupt` event, which the Claude adapter never
 * emits. So this file is written from the doc's PROSE, point by point:
 *
 *   - "uses `useFrontendTool` with a Promise-based handler"
 *   - "the handler stages its `resolve` callback in a ref keyed by tool-call id"
 *   - "`setPending` is called from inside the handler ... and again with
 *      `null` after the user interacts"
 *   - "`render: () => null` keeps the chat transcript clean"
 *   - the picker renders in an app surface outside the chat.
 *
 * Layout and slot list follow the showcase file (chat right, surface left).
 * Every line here is therefore harness code reconstructed from prose.
 */
import { useCallback, useRef, useState } from "react";
import {
  CopilotKit,
  CopilotChat,
  useConfigureSuggestions,
  useFrontendTool,
} from "@copilotkit/react-core/v2";
import { z } from "zod";

import { DemoFrame } from "@/components/demo-frame";

import { generateFallbackSlots, type TimeSlot } from "../../_shared/interrupt-fallback-slots";

type Answer = { chosen_time: string; chosen_label: string } | { cancelled: true };
type Pending = { toolCallId: string; topic?: string; attendee?: string };

// #region headless-promise-primitives
function useHeadlessScheduler() {
  const [pending, setPending] = useState<Pending | null>(null);
  // One resolver per tool-call id, so concurrent calls don't trample each other.
  const resolvers = useRef(new Map<string, (answer: Answer) => void>());

  useFrontendTool({
    agentId: "interrupt-headless",
    name: "schedule_meeting",
    description:
      "Ask the user to pick a meeting time. The picker is shown in the app, " +
      "and the user's choice (or a cancel) is returned as the result.",
    parameters: z.object({
      topic: z.string().describe("What the meeting is about"),
      attendee: z.string().optional().describe("Who the meeting is with"),
    }),
    handler: async ({ topic, attendee }, { toolCall }) =>
      new Promise<Answer>((resolve) => {
        resolvers.current.set(toolCall.id, resolve);
        setPending({ toolCallId: toolCall.id, topic, attendee });
      }),
    // Keep the transcript clean: the picker lives in the app surface.
    render: () => null,
  });

  const answer = useCallback((toolCallId: string, value: Answer) => {
    resolvers.current.get(toolCallId)?.(value);
    resolvers.current.delete(toolCallId);
    setPending(null);
  }, []);

  return { pending, answer };
}
// #endregion headless-promise-primitives

function Layout() {
  const { pending, answer } = useHeadlessScheduler();

  useConfigureSuggestions({
    suggestions: [
      {
        title: "Book a call with sales",
        message: "Book an intro call with the sales team to discuss pricing.",
      },
      {
        title: "Schedule a 1:1 with Alice",
        message: "Schedule a 1:1 with Alice next week to review Q2 goals.",
      },
    ],
    available: "always",
  });

  return (
    <div className="grid h-full grid-cols-[1fr_420px] bg-slate-50 dark:bg-slate-950">
      <AppSurface pending={pending} answer={answer} />
      <div className="min-h-0 border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <CopilotChat agentId="interrupt-headless" className="h-full" />
      </div>
    </div>
  );
}

function AppSurface({
  pending,
  answer,
}: {
  pending: Pending | null;
  answer: (toolCallId: string, value: Answer) => void;
}) {
  const [slots] = useState<TimeSlot[]>(() => generateFallbackSlots());
  const [last, setLast] = useState<string | null>(null);

  return (
    <div data-testid="interrupt-headless-app-surface" className="flex h-full flex-col">
      <header className="border-b border-slate-200 bg-white px-8 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">
          Headless interrupt · app surface
        </div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Scheduling</h1>
      </header>
      <div className="flex flex-1 items-center justify-center p-8">
        {pending ? (
          <div
            role="dialog"
            data-testid="interrupt-headless-popup"
            data-tool-call-id={pending.toolCallId}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">Pick a time</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {pending.topic ?? "Meeting"}
            </h2>
            {pending.attendee && <p className="text-sm text-slate-500">with {pending.attendee}</p>}
            <div className="mt-5 grid grid-cols-2 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.iso}
                  type="button"
                  data-testid="interrupt-headless-slot"
                  onClick={() => {
                    setLast(`Picked ${slot.label}`);
                    answer(pending.toolCallId, { chosen_time: slot.iso, chosen_label: slot.label });
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-medium hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700"
                >
                  {slot.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              data-testid="interrupt-headless-cancel"
              onClick={() => {
                setLast("Cancelled");
                answer(pending.toolCallId, { cancelled: true });
              }}
              className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs uppercase tracking-[0.12em] text-slate-500 dark:border-slate-700"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div data-testid="interrupt-headless-empty" className="max-w-sm text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {last ? `Last answer: ${last}` : "Nothing scheduled yet"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Ask the assistant to book something. When it needs your input, the
              picker appears here — not in the chat.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/human-in-the-loop/headless" subtitle="agent: interrupt-headless">
      <CopilotKit runtimeUrl="/api/copilotkit" agent="interrupt-headless">
        <Layout />
      </CopilotKit>
    </DemoFrame>
  );
}
