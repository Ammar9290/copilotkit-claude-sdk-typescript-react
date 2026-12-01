"use client";

import { CopilotKit, CopilotSidebar, useAgent } from "@copilotkit/react-core/v2";

import { RawFetch } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /deploy/agentcore — https://docs.copilotkit.ai/claude-sdk-typescript/deploy/agentcore
 *
 * The doc's "I already have an agent" path end to end, against a LOCAL
 * stand-in for the AgentCore `/invocations` URL (see the runtime route).
 * `Providers` and `Page` are the doc's two React samples; the provider points
 * at this page's runtime instead of `/api/copilotkit` (harness glue).
 */
// #region doc-providers
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-agentcore" // doc: "/api/copilotkit"
      agent="my_agent"
      useSingleEndpoint={false}
      enableInspector={nestedInspectorSetting} // harness
    >
      {children}
    </CopilotKit>
  );
}
// #endregion doc-providers

// #region doc-page
function DocPage() {
  return (
    <main>
      <h1>My App</h1>
      <CopilotSidebar defaultOpen />
    </main>
  );
}
// #endregion doc-page

const freshConnect = () =>
  JSON.stringify({
    threadId: `never-run-${crypto.randomUUID()}`,
    runId: crypto.randomUUID(),
    messages: [],
    tools: [],
    context: [],
    state: {},
    forwardedProps: {},
  });

export default function Page() {
  return (
    <DemoFrame parentPath="/deploy/agentcore" subtitle="AgentCore stand-in · runtime: /api/copilotkit-agentcore">
      <Providers>
        <div className="h-full overflow-auto p-6 text-sm [&_h1]:text-2xl [&_h1]:font-semibold">
          <DocPage />
          <div className="mt-6 max-w-xl space-y-3 text-xs">
            <p className="text-slate-500">
              AgentCoreRunner: <code>connect()</code> for a thread that never ran must return an empty
              snapshot instead of failing:
            </p>
            <RawFetch
              testId="agentcore-connect"
              label="POST /agent/my_agent/connect (unknown thread)"
              url="/api/copilotkit-agentcore/agent/my_agent/connect"
              init={{ method: "POST", headers: { "content-type": "application/json" }, body: freshConnect() }}
            />
            <p className="text-slate-500">
              Troubleshooting: the same agent with the token env var unset (<code>Bearer undefined</code>):
            </p>
            <UnsetTokenRun />
          </div>
        </div>
      </Providers>
    </DemoFrame>
  );
}

function UnsetTokenRun() {
  const { agent } = useAgent({ agentId: "my_agent_unset_token" });
  void agent;
  return (
    <RawFetch
      testId="agentcore-unset"
      label="POST /agent/my_agent_unset_token/run"
      url="/api/copilotkit-agentcore/agent/my_agent_unset_token/run"
      init={{
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          threadId: crypto.randomUUID(),
          runId: crypto.randomUUID(),
          messages: [{ id: "m1", role: "user", content: "hi" }],
          tools: [],
          context: [],
          state: {},
          forwardedProps: {},
        }),
      }}
    />
  );
}
