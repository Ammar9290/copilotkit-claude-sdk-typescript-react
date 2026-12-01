"use client";

import { DemoFrame } from "@/components/demo-frame";

import { GovernedDemo } from "../GovernedDemo";

/** /human-in-the-loop/governed-actions demo against the Claude agent. */
export default function Page() {
  return (
    <DemoFrame parentPath="/human-in-the-loop/governed-actions" subtitle="agent: governed-actions (Claude)">
      <GovernedDemo />
    </DemoFrame>
  );
}
