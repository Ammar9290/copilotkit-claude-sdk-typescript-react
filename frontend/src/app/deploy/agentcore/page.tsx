import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/deploy/agentcore"
      premium={
        <>
          A real AWS Bedrock AgentCore deployment (CLI templates, CDK stacks, Cognito, AgentCore memory) needs AWS
          credentials and cannot run here. The &quot;I already have an agent&quot; path IS exercised: the doc&apos;s runtime
          route, <code>AgentCoreRunner</code> and React samples run against a local stand-in for the AgentCore{" "}
          <code>/invocations</code> URL that enforces a Bearer token like AgentCore does.
        </>
      }
      what={
        <>
          <p>
            Browser → Copilot Runtime (<code>/api/copilotkit-agentcore</code>, doc route) → HttpAgent with a server-held
            Bearer token → <code>agentcore-invocations</code> (backend stand-in, Claude agent). The provider and the{" "}
            <code>CopilotSidebar</code> page are the doc&apos;s samples.
          </p>
          <p>
            Two side checks: a <code>connect</code> for a thread that never ran (the <code>AgentCoreRunner</code>{" "}
            override answers with an empty snapshot) and the Troubleshooting case — the token env var unset, i.e.{" "}
            <code>Bearer undefined</code>.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Reply with exactly: agentcore ok"],
        expect:
          "The sidebar answers through the stand-in. 'connect (unknown thread)' returns RUN_STARTED, MESSAGES_SNAPSHOT (messages: []), RUN_FINISHED. The unset-token run ends with RUN_ERROR carrying HTTP 401 and the 'Missing Authentication Token' JSON-RPC body.",
        fail: "A 401 on my_agent means the runtime did not send the configured token; a 404/error on the unknown-thread connect means the runner override is not in effect.",
      }}
      sources={[
        { file: "frontend/src/app/api/copilotkit-agentcore/[[...slug]]/route.ts" },
        { file: "frontend/src/app/api/copilotkit-agentcore/agent-core-runner.ts" },
        { file: "frontend/src/app/deploy/agentcore/demo-chat/page.tsx", region: "doc-providers" },
        { file: "frontend/src/app/deploy/agentcore/demo-chat/page.tsx", region: "doc-page" },
        { file: "backend/src/agents/backend-runtime.ts" },
      ]}
      discrepancies={[
        <>
          The doc&apos;s <code>AgentCoreRunner</code> does not type-check: both <code>of&lt;BaseEvent&gt;(…)</code> calls are
          TS2344 (<code>Type &apos;BaseEvent&apos; does not satisfy the constraint &apos;readonly unknown[]&apos;</code>) — rxjs 7.8&apos;s{" "}
          <code>of</code> takes the tuple of value types as its type argument. It runs fine.
        </>,
        <>
          The doc&apos;s route imports <code>InMemoryAgentRunner</code> but never uses it.
        </>,
        <>
          The route exports only <code>GET</code> and <code>POST</code>, while the Runtime endpoints page says a
          multi-route handler must also mount <code>PATCH</code> and <code>DELETE</code>; chat works without them (thread
          mutations are Intelligence-only).
        </>,
        <>
          <code>new HttpAgent()</code> in the runtime&apos;s agents map fails type-checking with the pinned{" "}
          <code>@ag-ui/client@1.0.2</code> (README §9); runs fine.
        </>,
      ]}
    />
  );
}
