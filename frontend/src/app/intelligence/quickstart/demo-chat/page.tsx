"use client";

/**
 * Intelligence quickstart — "Connect your frontend" + "Confirm the connection".
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/quickstart
 *
 * The provider is the doc's (see IntelligenceProvider); the chat is plain
 * `CopilotChat` so a message creates a Thread in the cloud project. The /info
 * strip is the doc's curl check, run from the browser.
 */
import { CopilotChat } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import { IntelligenceProvider } from "@/components/intelligence/intelligence-provider";
import { RuntimeInfo } from "@/components/intelligence/runtime-info";

export default function Page() {
  return (
    <DemoFrame parentPath="/intelligence/quickstart" subtitle="runtime in Intelligence mode · cloud-hosted project">
      <IntelligenceProvider>
        <div className="flex h-full flex-col gap-2 p-3">
          <RuntimeInfo />
          <div className="min-h-0 flex-1" data-testid="quickstart-chat">
            <CopilotChat agentId="intelligence-agent" className="h-full" />
          </div>
        </div>
      </IntelligenceProvider>
    </DemoFrame>
  );
}
