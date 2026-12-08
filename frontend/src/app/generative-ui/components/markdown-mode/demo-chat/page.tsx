"use client";

/**
 * /generative-ui/components/markdown-mode demo: "Turn it on" (app/providers.tsx, React tab), as
 * published; a second section is "Build your own prompt" (`sendContext: false`).
 * HARNESS glue: the switcher and the Inspector hand-off.
 */
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { Sections } from "../../_shared/sections";

// #region doc
import { CopilotChat } from "@copilotkit/react-core/v2"; // ADDED: the chat the page renders into
import { CopilotKitProvider } from "@copilotkit/react-core/v2";
import { standardUI } from "@copilotkit/react-core/v2/generative-ui";

function Providers({ children }: { children: React.ReactNode }) { // ADDED: wrapper around the page's JSX
  return (
<CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: standardUI, transport: "markdown" }}
  enableInspector={nestedInspectorSetting} // HARNESS
>
  {children}
</CopilotKitProvider>
  );
}

function OwnPrompt({ children }: { children: React.ReactNode }) { // ADDED: wrapper
  return (
<CopilotKitProvider
  runtimeUrl="/api/copilotkit"
  generativeUI={{ ui: standardUI, transport: "markdown", sendContext: false }}
  enableInspector={nestedInspectorSetting} // HARNESS
>
  {children}
</CopilotKitProvider>
  );
}
// #endregion doc

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/components/markdown-mode" subtitle='agent: default · transport: "markdown"'>
      <Sections
        sections={[
          { id: "markdown", label: 'transport: "markdown"', render: () => <Providers><CopilotChat className="h-full" /></Providers> },
          { id: "own-prompt", label: "sendContext: false", render: () => <OwnPrompt><CopilotChat className="h-full" /></OwnPrompt> },
        ]}
      />
    </DemoFrame>
  );
}
