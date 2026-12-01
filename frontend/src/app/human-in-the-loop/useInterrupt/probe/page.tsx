"use client";

/**
 * HARNESS PROBE (not a doc demo): the SAME doc component, pointed at
 * `gen-ui-interrupt-probe` — an LLM-free backend
 * (backend/src/agents/interactivity/interrupt-probe.ts) that emits a CUSTOM
 * `on_interrupt` event with a JSON-string `{ topic, attendee, slots }` value
 * and answers the `forwardedProps.command.resume` it gets back. Proves the
 * `useInterrupt` hook + render code work when a backend actually interrupts.
 */
import { DemoFrame } from "@/components/demo-frame";

import { GenUiInterruptDemo } from "../GenUiInterruptDemo";

export default function Page() {
  return (
    <DemoFrame parentPath="/human-in-the-loop/useInterrupt" subtitle="HARNESS PROBE — agent: gen-ui-interrupt-probe (no LLM)">
      <div className="h-full [&_.h-screen]:!h-full">
        <GenUiInterruptDemo agent="gen-ui-interrupt-probe" />
      </div>
    </DemoFrame>
  );
}
