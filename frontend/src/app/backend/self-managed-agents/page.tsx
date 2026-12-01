import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/backend/self-managed-agents"
      premium={
        <>
          The doc marks <code>selfManagedAgents</code> as part of the Intelligence Enterprise plan for production use; no
          license key is set here. What happens locally without one is recorded in the status note.
        </>
      }
      what={
        <>
          <p>
            The browser runs the <code>HttpAgent</code> itself — no Copilot Runtime. Tabs: the doc&apos;s production{" "}
            <code>selfManagedAgents={"{{ \"support-agent\": … }}"}</code>, the development{" "}
            <code>agents__unsafe_dev_only={"{{ \"my-agent\": … }}"}</code>, both props with the same key (doc:
            selfManagedAgents wins), selfManagedAgents combined with <code>runtimeUrl</code>, and the doc&apos;s dev URL{" "}
            <code>http://localhost:8000</code> verbatim.
          </p>
          <p>
            Each backend agent starts its reply with its own tag (<code>[support-agent]</code> /{" "}
            <code>[my-agent]</code>) so the collision tab shows which one answered.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Who are you? one short sentence."],
        expect:
          "selfManagedAgents → reply starts [support-agent]; agents__unsafe_dev_only → [my-agent]; Key collision → [support-agent]; + runtimeUrl → both chats answer.",
        fail: "No reply and a CORS error in the console on the 'Doc URL verbatim' tab is the expected doc gap (see below).",
      }}
      sources={[
        { file: "frontend/src/app/backend/self-managed-agents/demo-chat/page.tsx" },
        { file: "frontend/src/app/api/copilotkit-self-managed-agents/[[...slug]]/route.ts" },
        { file: "backend/src/agents/backend-runtime.ts" },
      ]}
      discrepancies={[
        <>
          <b>The doc&apos;s development sample fails verbatim against the Quickstart agent server</b>:{" "}
          <code>new HttpAgent({"{ url: \"http://localhost:8000\" }"})</code> from the browser is blocked —{" "}
          <code>Access to fetch at &apos;http://localhost:8000/&apos; from origin &apos;http://localhost:3000&apos; has been blocked by CORS policy: Response to preflight request doesn&apos;t pass access control check</code>
          , then <code>agent_run_failed_event: Failed to fetch</code>. The Quickstart&apos;s Express server sends no CORS
          headers and the page never mentions CORS. The other tabs use a same-origin pass-through.
        </>,
        <>
          No Enterprise license is set, yet <code>selfManagedAgents</code> runs with no license warning or error in the
          browser (2026-11-20) — the licensing callout is not enforced locally.
        </>,
        <>
          Precedence verified: with the same key in both props, the <code>selfManagedAgents</code> agent answered.
        </>,
        <>
          <code>new HttpAgent()</code> passed to <code>selfManagedAgents</code> / <code>agents__unsafe_dev_only</code> fails
          type-checking with the doc&apos;s <code>@ag-ui/client@1.0.2</code> pin (react-core types against 1.0.5; README §9).
        </>,
      ]}
    />
  );
}
