"use client";

import { CopilotChat, useAgentContext, useFrontendTool } from "@copilotkit/react-core/v2";
import { useState } from "react";
import { z } from "zod";

import { DemoFrame } from "@/components/demo-frame";

/**
 * /inspector — https://docs.copilotkit.ai/claude-sdk-typescript/inspector
 *
 * The Inspector needs no code: the ROOT provider (`components/providers.tsx`)
 * leaves `enableInspector` at its default, so on localhost dev builds the
 * launcher button appears in the page corner. This demo only gives each
 * Inspector pane something to show:
 *   - a chat on the shared runtime's `default` agent → Agent, AG-UI Events
 *   - one frontend tool → the Frontend Tools pane (only appears once a tool is registered)
 *   - one context entry → the Context pane
 */
export default function Page() {
  const [color, setColor] = useState("#e2e8f0");

  useFrontendTool({
    name: "setPanelColor",
    description: "Set the background colour of the demo panel (CSS colour).",
    parameters: z.object({ color: z.string() }),
    handler: async ({ color }) => {
      setColor(color);
      return `panel colour set to ${color}`;
    },
  });
  useAgentContext({
    description: "Inspector demo context",
    value: { page: "/inspector/demo-chat", note: "visible in the Inspector's Context pane" },
  });

  return (
    <DemoFrame parentPath="/inspector" subtitle="root provider · agent: default">
      <div className="grid h-full min-h-0 lg:grid-cols-[1fr_22rem]">
        <CopilotChat className="h-full" />
        <aside
          data-testid="inspector-panel"
          data-color={color}
          style={{ background: color }}
          className="space-y-2 overflow-auto border-l border-slate-200 p-4 text-xs text-slate-900 dark:border-slate-800"
        >
          <p className="font-semibold">Open the Inspector</p>
          <ol className="list-decimal space-y-1 pl-4">
            <li>Click the round CopilotKit launcher in the top-right corner.</li>
            <li>
              <b>Agent</b>: <code>default</code> should be listed.
            </li>
            <li>
              Send <code>Set the panel colour to lightgreen</code>, then open <b>AG-UI Events</b> and watch
              the run&apos;s events arrive.
            </li>
            <li>
              <b>Frontend Tools</b> lists <code>setPanelColor</code>; <b>Context</b> lists this page&apos;s
              context entry.
            </li>
            <li>
              <b>Rich Threads</b> is locked (no Intelligence on the shared runtime) and offers a setup
              prompt instead.
            </li>
          </ol>
          <p>
            panel colour: <code data-testid="panel-color">{color}</code>
          </p>
        </aside>
      </div>
    </DemoFrame>
  );
}
