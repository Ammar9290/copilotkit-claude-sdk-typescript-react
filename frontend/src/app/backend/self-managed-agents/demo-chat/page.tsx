"use client";

import { HttpAgent } from "@ag-ui/client";
import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { Tabs } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /backend/self-managed-agents —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/self-managed-agents
 *
 * Every tab mounts its own provider with NO `runtimeUrl` (except "combined"):
 * the browser runs the HttpAgent itself. Harness glue: the doc's agent URLs
 * (`https://agents.example.com/support`, `http://localhost:8000`) are replaced
 * by `/api/copilotkit-self-managed-agents/<agent>`, a same-origin
 * pass-through to the Claude agent server, because that server sends no CORS
 * headers. The "doc URL verbatim" tab keeps `http://localhost:8000` to show
 * what happens without it.
 */
const PROXY = "/api/copilotkit-self-managed-agents";

// #region doc-production
function Production() {
  const [supportAgent] = useState(
    () => new HttpAgent({ url: `${PROXY}/self-managed-support` }), // harness: was https://agents.example.com/support
  );
  return (
    // @ts-expect-error README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs react-core's 1.0.5
    <CopilotKit selfManagedAgents={{ "support-agent": supportAgent }} enableInspector={nestedInspectorSetting}>
      <CopilotChat agentId="support-agent" className="h-full" />
    </CopilotKit>
  );
}
// #endregion doc-production

// #region doc-development
function Development() {
  const [myAgent] = useState(() => new HttpAgent({ url: `${PROXY}/self-managed-dev` })); // harness: was http://localhost:8000
  return (
    // @ts-expect-error README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs react-core's 1.0.5
    <CopilotKit agents__unsafe_dev_only={{ "my-agent": myAgent }} enableInspector={nestedInspectorSetting}>
      <CopilotChat agentId="my-agent" className="h-full" />
    </CopilotKit>
  );
}
// #endregion doc-development

function DocUrlVerbatim() {
  const [myAgent] = useState(() => new HttpAgent({ url: "http://localhost:8000" }));
  return (
    // @ts-expect-error README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs react-core's 1.0.5
    <CopilotKit agents__unsafe_dev_only={{ "my-agent": myAgent }} enableInspector={nestedInspectorSetting}>
      <CopilotChat agentId="my-agent" className="h-full" />
    </CopilotKit>
  );
}

/** "How they relate": same key in both props — `selfManagedAgents` should win. */
function Collision() {
  const [agents] = useState(() => ({
    dev: new HttpAgent({ url: `${PROXY}/self-managed-dev` }),
    managed: new HttpAgent({ url: `${PROXY}/self-managed-support` }),
  }));
  return (
    <CopilotKit
      // @ts-expect-error README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs react-core's 1.0.5
      agents__unsafe_dev_only={{ "support-agent": agents.dev }}
      // @ts-expect-error README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs react-core's 1.0.5
      selfManagedAgents={{ "support-agent": agents.managed }}
      enableInspector={nestedInspectorSetting}
    >
      <CopilotChat agentId="support-agent" className="h-full" />
    </CopilotKit>
  );
}

/** "You can combine selfManagedAgents with runtimeUrl." */
function Combined() {
  const [supportAgent] = useState(() => new HttpAgent({ url: `${PROXY}/self-managed-support` }));
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit"
      // @ts-expect-error README §9: HttpAgent from @ag-ui/client 1.0.2 (doc pin) vs react-core's 1.0.5
      selfManagedAgents={{ "support-agent": supportAgent }}
      enableInspector={nestedInspectorSetting}
    >
      <div className="grid h-full min-h-0 lg:grid-cols-2">
        <div className="flex min-h-0 flex-col border-r border-slate-200 dark:border-slate-800">
          <p className="px-3 py-1 text-xs text-slate-500">support-agent (self-managed)</p>
          <CopilotChat agentId="support-agent" className="min-h-0 flex-1" />
        </div>
        <div className="flex min-h-0 flex-col" data-testid="combined-runtime-chat">
          <p className="px-3 py-1 text-xs text-slate-500">default (discovered from runtimeUrl)</p>
          <CopilotChat agentId="default" className="min-h-0 flex-1" />
        </div>
      </div>
    </CopilotKit>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/self-managed-agents" subtitle="browser → agent, no runtime">
      <Tabs
        tabs={[
          { id: "production", label: "selfManagedAgents", render: () => <Production /> },
          { id: "development", label: "agents__unsafe_dev_only", render: () => <Development /> },
          { id: "collision", label: "Key collision", render: () => <Collision /> },
          { id: "combined", label: "+ runtimeUrl", render: () => <Combined /> },
          { id: "doc-url", label: "Doc URL verbatim (localhost:8000)", render: () => <DocUrlVerbatim /> },
        ]}
      />
    </DemoFrame>
  );
}
