import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/backend/custom-ag-ui-agent"
      what={
        <>
          <p>
            An agent written by hand as an <code>AbstractAgent</code> subclass, registered in the runtime&apos;s agents
            map. The page&apos;s runtime holds the doc&apos;s <code>EchoAgent</code> (as <code>default</code>), its{" "}
            <code>SupportAgent</code> with the <code>clone()</code> override, the same SupportAgent <i>without</i> the
            override (to reproduce the doc&apos;s failure section) and the doc&apos;s remote <code>HttpAgent</code>.
          </p>
        </>
      }
      tryIt={{
        prompts: ["hello", "my printer is broken"],
        expect:
          "default replies `You said: hello`. support replies with the fake client's answer. support-no-clone ends in RUN_ERROR mentioning `reading 'answer'` (the documented symptom). remote replies via the Claude agent server.",
        fail: "support failing like support-no-clone means the clone override is not copying the field.",
      }}
      sources={[
        { file: "frontend/src/app/backend/custom-ag-ui-agent/echo-agent.ts" },
        { file: "frontend/src/app/backend/custom-ag-ui-agent/support-agent.ts" },
        { file: "frontend/src/app/backend/custom-ag-ui-agent/support-agent-no-clone.ts" },
        { file: "frontend/src/app/api/copilotkit-custom-ag-ui-agent/[[...slug]]/route.ts" },
        { file: "frontend/src/app/backend/custom-ag-ui-agent/demo-chat/page.tsx" },
      ]}
      discrepancies={[
        <>
          The doc&apos;s install pins <code>@ag-ui/client@1.0.2</code> and says <code>npm ls @ag-ui/client</code> should
          show one deduped version; with <code>@copilotkit/runtime</code> 1.89 it shows two (1.0.2 and the
          runtime&apos;s nested 1.0.5), and passing the subclasses to <code>CopilotRuntime</code> fails type-checking
          (README §9). Runs fine.
        </>,
      ]}
    />
  );
}
