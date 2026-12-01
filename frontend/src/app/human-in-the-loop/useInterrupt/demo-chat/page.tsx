"use client";

/** /human-in-the-loop/useInterrupt demo: the doc's component against the doc's
 * agent id (`gen-ui-interrupt`, a real Claude agent). Harness: frame only. */
import { DemoFrame } from "@/components/demo-frame";

import { GenUiInterruptDemo } from "../GenUiInterruptDemo";

export default function Page() {
  return (
    <DemoFrame parentPath="/human-in-the-loop/useInterrupt" subtitle="agent: gen-ui-interrupt (Claude)">
      <div className="h-full [&_.h-screen]:!h-full">
        <GenUiInterruptDemo />
      </div>
    </DemoFrame>
  );
}
