"use client";

import React from "react";
import { CopilotKit, CopilotPopup } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { MainContent } from "./main-content";
import { Suggestions } from "./suggestions-mount";

/**
 * CopilotPopup — the doc's `src/app/demos/prebuilt-popup/page.tsx`.
 * https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/popup
 *
 * The JSX inside the region is the doc's "Basic setup" snippet verbatim
 * (`<MainContent />` / `<Suggestions />` are the showcase's demo components,
 * copied next to this file).
 *
 * Harness glue: `DemoFrame` and `enableInspector` on the nested provider.
 */
export default function PrebuiltPopupDemo() {
  return (
    <DemoFrame parentPath="/prebuilt-components/popup" subtitle="agent: prebuilt-popup">
      {/* #region popup-basic-setup */}
      <CopilotKit runtimeUrl="/api/copilotkit" agent="prebuilt-popup" enableInspector={nestedInspectorSetting}>
        <MainContent />
        <CopilotPopup
          agentId="prebuilt-popup"
          defaultOpen={true}
          labels={{
            chatInputPlaceholder: "Ask the popup anything...",
          }}
        />
        <Suggestions />
      </CopilotKit>
      {/* #endregion popup-basic-setup */}
    </DemoFrame>
  );
}
