"use client";

/**
 * /generative-ui/components/transports demo: the page's three provider setups (React tab), as
 * published, one per section: the tool transport (default), the markdown transport, and generative UI
 * for some agents only (`agentIds: ["shop"]`, so this chat's `default` agent gets none).
 * HARNESS glue: the switcher and the Inspector hand-off.
 */
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { Sections } from "../../_shared/sections";

// #region doc
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2"; // ADDED: import not shown
import { standardUI } from "@copilotkit/react-core/v2/generative-ui";

function ToolTransport({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: standardUI }}
      enableInspector={nestedInspectorSetting} // HARNESS
    >
      {children}
    </CopilotKitProvider>
  );
}

function MarkdownTransport({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: standardUI, transport: "markdown" }}
      enableInspector={nestedInspectorSetting} // HARNESS
    >
      {children}
    </CopilotKitProvider>
  );
}

function OnlySomeAgents({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider
      runtimeUrl="/api/copilotkit"
      generativeUI={{ ui: standardUI, agentIds: ["shop"] }}
      enableInspector={nestedInspectorSetting} // HARNESS
    >
      {children}
    </CopilotKitProvider>
  );
}
// #endregion doc

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/components/transports" subtitle="agent: default · ui: standardUI">
      <Sections
        sections={[
          { id: "tool", label: "Tool transport (default)", render: () => <ToolTransport><CopilotChat className="h-full" /></ToolTransport> },
          { id: "markdown", label: 'transport: "markdown"', render: () => <MarkdownTransport><CopilotChat className="h-full" /></MarkdownTransport> },
          { id: "agent-ids", label: 'agentIds: ["shop"]', render: () => <OnlySomeAgents><CopilotChat className="h-full" /></OnlySomeAgents> },
        ]}
      />
    </DemoFrame>
  );
}
