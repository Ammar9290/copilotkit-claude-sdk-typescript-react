"use client";

// Copied from the CopilotKit showcase (prebuilt-sidebar/main-content.tsx), which the
// doc names as a "demo component" but does not print. Harness edits: h-screen ->
// h-full (DemoFrame owns the viewport) and shadcn tokens -> Tailwind slate/indigo,
// since this app defines no shadcn theme. A data-testid was added for the recorder.

import React from "react";
import { PanelRightOpen } from "lucide-react";

export function MainContent() {
  return (
    <main data-testid="sidebar-main-content" className="h-full w-full overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <PanelRightOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Sidebar demo
        </h1>
        <p className="max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-400">
          The pre-built{" "}
          <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-sm">
            &lt;CopilotSidebar /&gt;
          </code>{" "}
          docks to the edge of the viewport and pushes this page&apos;s content
          instead of overlapping it. Toggle it with the launcher to see the
          layout shift.
        </p>
      </div>
    </main>
  );
}
