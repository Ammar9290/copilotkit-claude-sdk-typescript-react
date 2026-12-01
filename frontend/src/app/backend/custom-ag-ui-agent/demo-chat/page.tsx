"use client";

import { CopilotChat, CopilotKit, useAgent } from "@copilotkit/react-core/v2";

import { EventList, useEventCapture } from "@/components/backend-runtime/event-stream";
import { Tabs } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /backend/custom-ag-ui-agent —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-ag-ui-agent
 *
 * One provider on this page's runtime (`/api/copilotkit-custom-ag-ui-agent`),
 * one tab per agent in its map, each with the raw AG-UI events beside the chat
 * so RUN_ERROR from the missing-`clone` agent is visible.
 */
function AgentPane({ agentId }: { agentId: string }) {
  const { agent } = useAgent({ agentId });
  const { events, clear } = useEventCapture(agent);
  return (
    <div className="grid h-full min-h-0 lg:grid-cols-2">
      <div className="min-h-0 border-r border-slate-200 dark:border-slate-800">
        <CopilotChat agentId={agentId} className="h-full" />
      </div>
      <EventList events={events} onClear={clear} />
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/custom-ag-ui-agent" subtitle="runtime: /api/copilotkit-custom-ag-ui-agent">
      <CopilotKit runtimeUrl="/api/copilotkit-custom-ag-ui-agent" enableInspector={nestedInspectorSetting}>
        <Tabs
          tabs={[
            { id: "echo", label: "default · EchoAgent", render: () => <AgentPane agentId="default" /> },
            { id: "support", label: "support · with clone()", render: () => <AgentPane agentId="support" /> },
            { id: "no-clone", label: "support-no-clone", render: () => <AgentPane agentId="support-no-clone" /> },
            { id: "remote", label: "remote · HttpAgent", render: () => <AgentPane agentId="remote" /> },
          ]}
        />
      </CopilotKit>
    </DemoFrame>
  );
}
