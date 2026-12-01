"use client";

import { HttpAgent } from "@ag-ui/client";
import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { Tabs } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { lastTurnOnly, TrimHistoryMiddleware } from "../trim-history";

/**
 * /backend/message-history —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/message-history
 *
 * Every tab talks to the same probe agent (`message-history-probe`), which
 * replies `RECEIVED <n> message(s): [roles]` — the length of the
 * `input.messages` that actually reached it. Send two messages per tab: the
 * second reply shows whether trimming happened, while the chat transcript
 * itself stays complete.
 *
 *   untrimmed   root provider, shared runtime — the baseline (3 messages)
 *   browser     the doc's `messageFilter={(messages) => messages.slice(-1)}`
 *   runtime     the doc's TrimHistoryMiddleware on the runtime's agent
 *   self-managed the doc's middleware on an agent passed via `selfManagedAgents`
 */

function Untrimmed() {
  return <CopilotChat agentId="message-history-probe" className="h-full" />;
}

// #region doc-browser
function BrowserTrim() {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit"
      messageFilter={(messages) => messages.slice(-1)}
      enableInspector={nestedInspectorSetting}
    >
      <CopilotChat agentId="message-history-probe" className="h-full" />
    </CopilotKit>
  );
}
// #endregion doc-browser

function RuntimeTrim() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-message-history" enableInspector={nestedInspectorSetting}>
      <CopilotChat className="h-full" />
    </CopilotKit>
  );
}

// #region doc-self-managed
function SelfManagedTrim() {
  const [supportAgent] = useState(() => {
    // Harness glue: same-origin pass-through instead of https://agents.example.com/support
    const supportAgent = new HttpAgent({ url: "/api/copilotkit-self-managed-agents/message-history-probe" });
    supportAgent.use(new TrimHistoryMiddleware(lastTurnOnly));
    return supportAgent;
  });
  return (
    // @ts-expect-error README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs react-core's 1.0.5
    <CopilotKit selfManagedAgents={{ "support-agent": supportAgent }} enableInspector={nestedInspectorSetting}>
      <CopilotChat agentId="support-agent" className="h-full" />
    </CopilotKit>
  );
}
// #endregion doc-self-managed

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/message-history" subtitle="probe agent: message-history-probe">
      <Tabs
        tabs={[
          { id: "untrimmed", label: "Untrimmed (baseline)", render: () => <Untrimmed /> },
          { id: "browser", label: "messageFilter (browser)", render: () => <BrowserTrim /> },
          { id: "runtime", label: "TrimHistoryMiddleware (runtime)", render: () => <RuntimeTrim /> },
          { id: "self-managed", label: "Middleware on selfManagedAgents", render: () => <SelfManagedTrim /> },
        ]}
      />
    </DemoFrame>
  );
}
