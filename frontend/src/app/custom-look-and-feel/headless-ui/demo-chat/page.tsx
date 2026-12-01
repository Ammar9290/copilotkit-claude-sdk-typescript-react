"use client";

import { DemoFrame } from "@/components/demo-frame";

import { CompleteChat, SimpleChat } from "./chats";

/**
 * The Headless UI page's two examples side by side: `headless-simple` (two
 * hooks, text only) and `headless-complete` (MessageList with tool calls and
 * activity messages). No <CopilotChat>, no slots — every pixel is ours.
 */
export default function Page() {
  return (
    <DemoFrame
      parentPath="/custom-look-and-feel/headless-ui"
      subtitle="agents: headless-simple · headless-complete"
    >
      <div className="grid h-full grid-cols-1 divide-slate-200 md:grid-cols-2 md:divide-x dark:divide-slate-800">
        <section className="flex min-h-0 flex-col">
          <h2 className="shrink-0 border-b border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800">
            Minimal · headless-simple
          </h2>
          <div className="min-h-0 flex-1">
            <SimpleChat />
          </div>
        </section>
        <section className="flex min-h-0 flex-col">
          <h2 className="shrink-0 border-b border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800">
            Complete · headless-complete (tool calls + activity)
          </h2>
          <div className="min-h-0 flex-1">
            <CompleteChat />
          </div>
        </section>
      </div>
    </DemoFrame>
  );
}
