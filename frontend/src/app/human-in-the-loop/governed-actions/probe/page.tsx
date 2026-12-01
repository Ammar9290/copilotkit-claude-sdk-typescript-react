"use client";

import { DemoFrame } from "@/components/demo-frame";

import { GovernedDemo } from "../GovernedDemo";

/**
 * HARNESS PROBE (not a doc demo): the same doc components against
 * `governed-actions-probe`, an LLM-free backend that ends its first run with
 * a STANDARD AG-UI interrupt (`RUN_FINISHED.outcome.type === "interrupt"`,
 * action in `interrupt.metadata.action`) and echoes the `resume[]` it gets.
 * Exercises the doc's inline `useInterrupt` pattern, which the Claude
 * adapter can never trigger.
 */
export default function Page() {
  return (
    <DemoFrame parentPath="/human-in-the-loop/governed-actions" subtitle="HARNESS PROBE — agent: governed-actions-probe (no LLM)">
      <GovernedDemo agent="governed-actions-probe" />
    </DemoFrame>
  );
}
