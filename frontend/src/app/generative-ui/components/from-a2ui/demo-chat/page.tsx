"use client";

/**
 * /generative-ui/components/from-a2ui demo: the migrated app, "Before and after" After (React tab), as
 * published, with the converted `appUI` catalog. The runtime needs no A2UI option ("Runtime, after":
 * nothing), which is the shared runtime as it is. HARNESS glue: the Inspector hand-off.
 */
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

// #region doc
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2"; // ADDED: imports not shown
import { appUI } from "../app-ui"; // ADDED

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: appUI }}
      enableInspector={nestedInspectorSetting} // HARNESS: the nested provider owns the Inspector
    >
      {children}
    </CopilotKitProvider>
  );
}
// #endregion doc

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/components/from-a2ui" subtitle="agent: default · ui: appUI (acme/flights@1)">
      <Providers>
        <CopilotChat className="h-full" />
      </Providers>
    </DemoFrame>
  );
}
