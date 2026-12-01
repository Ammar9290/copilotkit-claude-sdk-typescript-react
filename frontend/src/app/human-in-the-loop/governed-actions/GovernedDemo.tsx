"use client";

/**
 * Harness mounting for the Governed Actions samples (`./governed-action.tsx`,
 * doc code verbatim): one nested provider, both doc components mounted side
 * by side as the page offers them, and a chat. The doc gives no page/layout
 * for this, so this file is all harness.
 */
import { CopilotChat, CopilotKit, useConfigureSuggestions } from "@copilotkit/react-core/v2";

import { GovernedActionApproval, GovernedActionTool } from "./governed-action";

function Suggestions() {
  useConfigureSuggestions({
    suggestions: [
      {
        title: "Send an email",
        message: "Send an email to alice@example.com with the subject 'Q4 numbers' saying the report is attached.",
      },
    ],
    available: "always",
  });
  return null;
}

export function GovernedDemo({ agent = "governed-actions" }: { agent?: string }) {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" agent={agent}>
      {/* Pattern 1 (doc): inline approval via useInterrupt */}
      <GovernedActionApproval />
      {/* Pattern 2 (doc): tool-call approval via useHumanInTheLoop */}
      <GovernedActionTool />
      <Suggestions />
      <div className="mx-auto h-full max-w-4xl">
        <CopilotChat agentId={agent} className="h-full" />
      </div>
    </CopilotKit>
  );
}
