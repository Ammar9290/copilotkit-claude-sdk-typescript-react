"use client";

/**
 * /shared-state/streaming demo — the showcase's `shared-state-streaming/page.tsx`
 * (doc Code tab) unchanged inside `<DemoFrame>`; it contains the doc's
 * `useAgent({ updates: [OnStateChanged, OnRunStatusChanged] })` snippet.
 * Harness glue: the frame and the `h-screen` -> `h-full` override wrapper.
 */
import React from "react";
import {
  CopilotKit,
  useAgent,
  UseAgentUpdate,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

import { DemoLayout } from "../demo-layout";
import { useSharedStateStreamingSuggestions } from "../suggestions";

// #region showcase-page
interface StreamingAgentState {
  document?: string;
}

function SharedStateStreamingDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" agent="shared-state-streaming">
      <DemoContent />
    </CopilotKit>
  );
}

function DemoContent() {
  // Subscribe to BOTH state changes and run-status changes. The former
  // drives the per-token document rerender; the latter toggles the
  // "LIVE" badge when the agent starts / stops.
  const { agent } = useAgent({
    agentId: "shared-state-streaming",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });

  useSharedStateStreamingSuggestions();

  const agentState = agent.state as StreamingAgentState | undefined;
  const document = agentState?.document ?? "";
  const isRunning = agent.isRunning;

  return <DemoLayout document={document} isStreaming={isRunning} />;
}
// #endregion showcase-page

export default function Page() {
  return (
    <DemoFrame parentPath="/shared-state/streaming" subtitle="agent: shared-state-streaming">
      <div className="h-full [&_.h-screen]:!h-full">
        <SharedStateStreamingDemo />
      </div>
    </DemoFrame>
  );
}
