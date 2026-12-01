import { Notes } from "@/components/backend-runtime/notes";
import { CodeBlock, Panel } from "@/components/ui";

export default function Page() {
  return (
    <Notes
      path="/backend/message-history"
      what={
        <>
          <p>
            Four ways to forward history, all aimed at <code>message-history-probe</code>, an agent that answers{" "}
            <code>RECEIVED n message(s): [roles]</code> with the exact length of <code>input.messages</code>. Baseline (no
            trimming), the doc&apos;s browser <code>messageFilter={"{(messages) => messages.slice(-1)}"}</code>, the
            doc&apos;s <code>TrimHistoryMiddleware(lastTurnOnly)</code> attached in a runtime route, and the same
            middleware on an agent passed through <code>selfManagedAgents</code>.
          </p>
        </>
      }
      tryIt={{
        prompts: ["first message", "second message"],
        expect:
          "On the second turn: baseline says RECEIVED 3 message(s): [user, assistant, user]; the three trimmed tabs say RECEIVED 1 message(s): [user]. The transcript in every tab still shows all four bubbles.",
        fail: "A trimmed tab reporting 3 means that trimming path did not apply.",
      }}
      sources={[
        { file: "frontend/src/app/backend/message-history/trim-history.ts" },
        { file: "frontend/src/app/backend/message-history/check-trim-history.ts" },
        { file: "frontend/src/app/api/copilotkit-message-history/[[...slug]]/route.ts" },
        { file: "frontend/src/app/backend/message-history/demo-chat/page.tsx" },
        { file: "frontend/src/app/api/copilotkit-self-managed-agents/[[...slug]]/route.ts" },
      ]}
      discrepancies={[
        <>
          The doc&apos;s <code>check-trim-history.ts</code> script (marked <code>doctest=&quot;script&quot;</code>) runs
          and passes under tsx, but does not type-check: <code>trimmedParallel[i].toolCallId</code> is TS2339 on the
          un-narrowed <code>Message</code> union.
        </>,
        <>
          Verified in the browser (2026-11-20), second turn: baseline <code>RECEIVED 3 message(s): [user, assistant, user]</code>;{" "}
          <code>messageFilter</code>, runtime <code>TrimHistoryMiddleware</code> and middleware on a{" "}
          <code>selfManagedAgents</code> agent all <code>RECEIVED 1 message(s): [user]</code>, transcript intact.
        </>,
        <>
          The runtime sample omits the handler / exports; and the self-managed sample&apos;s{" "}
          <code>https://agents.example.com/support</code> is replaced by a same-origin pass-through (the Quickstart
          agent server has no CORS — see Self-managed agents).
        </>,
      ]}
    >
      <Panel title="The doc's check script — output (2026-11-20)">
        <CodeBlock code={"$ ../backend/node_modules/.bin/tsx src/app/backend/message-history/check-trim-history.ts\ntrim-history: forwarded only the answered call, next to its result"} language="bash" />
      </Panel>
    </Notes>
  );
}
