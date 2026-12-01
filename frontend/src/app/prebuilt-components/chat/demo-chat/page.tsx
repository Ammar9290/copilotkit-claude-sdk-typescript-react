"use client";

import React from "react";
import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { useAgenticChatSuggestions } from "./suggestions";

/**
 * CopilotChat — the doc's `src/app/demos/agentic-chat/page.tsx`.
 * https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/chat
 *
 * The provider and `Chat` component are the doc's two snippets verbatim; the
 * nested `<CopilotKit>` is the doc's own (it mounts one per demo).
 * `useAgenticChatSuggestions` is the showcase hook the doc names but does not
 * print (`./suggestions.ts`, copied from the showcase).
 *
 * Harness glue: `DemoFrame`, the sizing wrapper, and `enableInspector` (routes
 * the single Inspector to this nested provider — see lib/inspector.ts).
 */
export default function AgenticChatDemo() {
  return (
    <DemoFrame parentPath="/prebuilt-components/chat" subtitle="agent: agentic_chat">
      <div className="mx-auto h-full w-full max-w-4xl" data-testid="agentic-chat-container">
        {/* #region provider-setup */}
        <CopilotKit runtimeUrl="/api/copilotkit" agent="agentic_chat" enableInspector={nestedInspectorSetting}>
          <Chat />
        </CopilotKit>
        {/* #endregion provider-setup */}
      </div>
    </DemoFrame>
  );
}

// #region chat-component
function Chat() {
  useAgenticChatSuggestions();
  return <CopilotChat agentId="agentic_chat" />;
}
// #endregion chat-component
