import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/backend/copilot-runtime"
      what={
        <>
          <p>
            The runtime is the trusted server between browser and agents. This page&apos;s own runtime (
            <code>/api/copilotkit-copilot-runtime</code>) is the doc&apos;s minimal route file — four verbs,{" "}
            <code>InMemoryAgentRunner</code> — filled with the doc&apos;s own agents: <code>default</code> (BuiltInAgent,{" "}
            <code>&quot;openai:gpt-6-luna&quot;</code>) and <code>my_agent</code> (HttpAgent to the Claude agent server).
          </p>
          <p>
            &quot;Forwarding request headers&quot; is checked for real: the provider sends one header per rule in the
            doc&apos;s denylist and <code>forwardHeaders</code> sample; a probe agent replies with what reached it, and the
            table compares each header with the doc. The probe&apos;s HttpAgent sets its own <code>Authorization</code>{" "}
            to test &quot;server-configured headers win&quot;.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Reply with exactly: hello from default", "hi (Header forwarding tab)"],
        expect:
          "default and my_agent both reply. In Header forwarding every row is ✓: authorization = the server's <service-token>, x-tenant-id / x-user-id forwarded, x-request-id / x-internal-debug / x-acme-trace / x-forwarded-for / x-vercel-id / x-copilotcloud-public-api-key stripped. Which name routes: /info lists default, my_agent, header-echo, and useAgent('my-agent') shows the doc's 'not found after runtime sync' error.",
        fail: "A ✗ row is a forwarding rule that differs from the doc.",
      }}
      sources={[
        { file: "frontend/src/app/api/copilotkit-copilot-runtime/[[...slug]]/route.ts" },
        { file: "frontend/src/app/backend/copilot-runtime/demo-chat/page.tsx" },
        { file: "backend/src/agents/backend-runtime.ts" },
      ]}
      discrepancies={[
        <>
          The doc&apos;s default-agent sample uses <code>model: &quot;openai:gpt-6-luna&quot;</code> (colon); every other
          page uses <code>&quot;openai/gpt-6-luna&quot;</code> (slash). Both resolve: the colon form replied in the browser
          (2026-11-20).
        </>,
        <>
          The doc&apos;s &quot;Which name identifies an agent&quot; provider still passes{" "}
          <code>useSingleEndpoint={"{false}"}</code> — unnecessary since 1.69 (transport is auto-detected).
        </>,
        <>
          <code>new HttpAgent()</code> in the agents map fails type-checking with the doc&apos;s{" "}
          <code>@ag-ui/client@1.0.2</code> pin (README §9).
        </>,
        <>
          Built-in A2UI / mcpApps middleware and direct <code>agents__unsafe_dev_only</code> connection are covered by the
          Generative UI and Self-managed agents routes respectively.
        </>,
      ]}
    />
  );
}
