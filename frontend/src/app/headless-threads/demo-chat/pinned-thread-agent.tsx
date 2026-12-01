"use client";

import { useAgent } from "@copilotkit/react-core/v2";

import { THREADS_AGENT_ID } from "@/components/threads-streams/threads-provider";

/**
 * Doc "Driving one agent per thread": `useAgent` with the matched set
 * `agentId` + `runtimeAgentId` + `threadId`. Shown as a one-line readout of
 * the private proxied agent pinned to the selected thread.
 */
function Pinned({ threadId }: { threadId: string }) {
  // #region doc
  const { agent } = useAgent({
    agentId: `chat-${threadId}`, // local id, unique per mounted thread
    runtimeAgentId: THREADS_AGENT_ID, // doc: "default" — the one runtime agent
    threadId, // the thread this instance is pinned to
  });
  // #endregion doc

  return (
    <div
      data-testid="pinned-agent"
      className="shrink-0 border-b border-slate-200 px-3 py-1.5 font-mono text-[11px] text-slate-500 dark:border-slate-800"
    >
      pinned agent <span data-testid="pinned-agent-id">{agent.agentId}</span> → thread{" "}
      <span data-testid="pinned-thread-id">{agent.threadId}</span>
    </div>
  );
}

export function PinnedThreadAgent({ threadId }: { threadId?: string }) {
  if (!threadId) {
    return (
      <div className="shrink-0 border-b border-slate-200 px-3 py-1.5 font-mono text-[11px] text-slate-400 dark:border-slate-800">
        no thread selected (chat is on a freshly minted id)
      </div>
    );
  }
  return <Pinned threadId={threadId} />;
}

/**
 * The doc's warning, checked by the compiler: `{ agentId, threadId }` without
 * `runtimeAgentId` must not type-check. If this `@ts-expect-error` ever goes
 * unused, `tsc` fails and the doc claim no longer holds.
 */
export function __partialCombinationIsATypeError() {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  // @ts-expect-error doc: partial combinations do not compile
  return useAgent({ agentId: "x", threadId: "y" });
}
