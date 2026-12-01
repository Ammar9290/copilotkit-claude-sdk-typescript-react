"use client";

import { CopilotSidebar } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

/**
 * The Quickstart's `app/page.tsx` ("Add a chat surface"):
 * https://docs.copilotkit.ai/claude-sdk-typescript/quickstart#mount-copilotkit-in-react
 *
 * No `agentId`: like the doc, the sidebar talks to whatever agent the provider
 * names — the root `<CopilotKit runtimeUrl="/api/copilotkit" agent="default">`
 * in `components/providers.tsx`, which the runtime route maps to the doc's
 * `POST /` server on :8000.
 *
 * Harness glue: the `DemoFrame` wrapper (title bar + link back to the notes).
 */
export default function Page() {
  return (
    <DemoFrame parentPath="/quickstart" subtitle="agent: default (POST http://localhost:8000/)">
      {/* #region doc-page */}
      <main>
        <CopilotSidebar />
      </main>
      {/* #endregion doc-page */}
    </DemoFrame>
  );
}
