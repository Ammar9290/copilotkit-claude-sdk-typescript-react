"use client";

import { CopilotChat, useAgent } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { EventList, useEventCapture } from "@/components/backend-runtime/event-stream";
import { DemoFrame } from "@/components/demo-frame";

/**
 * /backend/ag-ui — https://docs.copilotkit.ai/claude-sdk-typescript/backend/ag-ui
 *
 * `AgentStatus` and `EventLog` are the doc's two `useAgent` samples. The doc
 * only `console.log`s from its callbacks; the harness additionally records
 * each callback hit so the panel can show which named callbacks fired, next to
 * a raw capture of every event (`EventList`, harness debug panel).
 */

// #region doc-agent-status
function AgentStatus() {
  const { agent } = useAgent({ agentId: "research-agent" });

  // agent.messages  — conversation history
  // agent.state     — current shared state
  // agent.isRunning — whether the agent is running
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs" data-testid="agent-status">
      <div className="flex gap-1">
        <dt className="text-slate-500">agent.isRunning</dt>
        <dd data-testid="agent-running" className="font-mono">{String(agent.isRunning)}</dd>
      </div>
      <div className="flex gap-1">
        <dt className="text-slate-500">agent.messages.length</dt>
        <dd data-testid="agent-message-count" className="font-mono">{agent.messages.length}</dd>
      </div>
      <div className="flex min-w-0 gap-1">
        <dt className="text-slate-500">agent.state</dt>
        <dd data-testid="agent-state" className="truncate font-mono">{JSON.stringify(agent.state)}</dd>
      </div>
    </dl>
  );
}
// #endregion doc-agent-status

// #region doc-event-log
function EventLog({ onHit }: { onHit: (callback: string, detail: string) => void }) {
  const { agent } = useAgent({ agentId: "research-agent" });

  useEffect(() => {
    const subscription = agent.subscribe({
      onTextMessageContentEvent({ textMessageBuffer }) {
        console.log("Streaming text:", textMessageBuffer);
        onHit("onTextMessageContentEvent", `${textMessageBuffer.length} chars buffered`); // harness
      },
      onToolCallEndEvent({ toolCallName, toolCallArgs }) {
        console.log("Tool called:", toolCallName, toolCallArgs);
        onHit("onToolCallEndEvent", `${toolCallName} ${JSON.stringify(toolCallArgs)}`); // harness
      },
      onStateChanged({ agent }) {
        console.log("State changed:", agent.state);
        onHit("onStateChanged", JSON.stringify(agent.state)); // harness
      },
    });
    return () => subscription.unsubscribe();
  }, [agent, onHit]);
  return null;
}
// #endregion doc-event-log

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/ag-ui" subtitle="agent: research-agent · shared runtime">
      <Demo />
    </DemoFrame>
  );
}

function Demo() {
  const { agent } = useAgent({ agentId: "research-agent" });
  const { events, clear } = useEventCapture(agent);
  const [hits, setHits] = useState<Record<string, string>>({});
  const [onHit] = useState(
    () => (callback: string, detail: string) => setHits((h) => ({ ...h, [callback]: detail })),
  );

  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <div className="flex min-h-0 flex-col border-b border-slate-200 lg:border-b-0 lg:border-r dark:border-slate-800">
        <div className="shrink-0 space-y-2 border-b border-slate-200 p-3 dark:border-slate-800">
          <AgentStatus />
          <EventLog onHit={onHit} />
          <ul className="space-y-0.5 text-xs" data-testid="doc-callbacks">
            {["onTextMessageContentEvent", "onToolCallEndEvent", "onStateChanged"].map((cb) => (
              <li key={cb} className="flex gap-2" data-testid={`callback-${cb}`} data-fired={cb in hits}>
                <span className={cb in hits ? "text-emerald-600" : "text-slate-400"}>
                  {cb in hits ? "✓" : "○"}
                </span>
                <code>{cb}</code>
                <span className="truncate text-slate-500">{hits[cb]}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-h-0 flex-1">
          <CopilotChat agentId="research-agent" className="h-full" />
        </div>
      </div>
      <EventList events={events} onClear={clear} />
    </div>
  );
}
