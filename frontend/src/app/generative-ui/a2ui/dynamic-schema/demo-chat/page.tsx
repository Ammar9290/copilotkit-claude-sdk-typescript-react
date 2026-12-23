"use client";

import { DemoFrame } from "@/components/demo-frame";

import Demo from "../_demo/page";

/**
 * Chrome-free surface for /generative-ui/a2ui/dynamic-schema. `Demo` is the page's own provider snippet
 * (`_demo/page.tsx`), unchanged; it mounts its own `<CopilotKit>` on /api/copilotkit-declarative-gen-ui.
 * Harness glue: this wrapper is a client module (the page's catalog carries renderer functions) and maps the
 * snippet's `h-screen` onto the frame's height.
 */
export default function Page() {
  return (
    <DemoFrame
      parentPath="/generative-ui/a2ui/dynamic-schema"
      subtitle="declarative-gen-ui · /api/copilotkit-declarative-gen-ui"
    >
      <div className="h-full min-h-0 [&_.h-screen]:h-full">
        <Demo />
      </div>
    </DemoFrame>
  );
}
