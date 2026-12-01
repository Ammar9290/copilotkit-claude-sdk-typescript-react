import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/backend/ag-ui"
      what={
        <>
          <p>
            <code>useAgent</code> hands back the AG-UI <code>AbstractAgent</code> proxy behind the chat. The demo
            mounts the doc&apos;s two snippets verbatim — <code>AgentStatus</code> (messages / state / isRunning) and{" "}
            <code>EventLog</code> (the three named callbacks) — on the doc&apos;s own <code>research-agent</code>,
            beside a raw capture of every event (<code>agent.subscribe({"{ onEvent }"})</code>).
          </p>
          <p>
            <code>research-agent</code> is a Claude Agent SDK agent with one backend tool that writes shared state,
            so a single turn exercises lifecycle, text, tool-call and state callbacks.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Research the topic: honeybees"],
        expect:
          "All three doc callbacks turn ✓ (onTextMessageContentEvent, onToolCallEndEvent with record_finding, onStateChanged), agent.state gains a findings entry, and the event list shows RUN_STARTED … TOOL_CALL_* … STATE_SNAPSHOT … TEXT_MESSAGE_* … RUN_FINISHED.",
        fail: "A callback stays ○ after the reply: that callback is not wired. No events at all: the proxy never subscribed (agent id mismatch).",
      }}
      sources={[
        { file: "frontend/src/app/backend/ag-ui/demo-chat/page.tsx", region: "doc-agent-status" },
        { file: "frontend/src/app/backend/ag-ui/demo-chat/page.tsx", region: "doc-event-log" },
        { file: "frontend/src/components/backend-runtime/event-stream.tsx" },
        { file: "backend/src/agents/backend-runtime.ts" },
      ]}
      discrepancies={[
        <>
          The doc&apos;s snippets are hook bodies without a return value; they are mounted as components that render
          their values (harness glue, marked inline).
        </>,
        <>
          The doc&apos;s &quot;How agents slot into the runtime&quot; <code>HttpAgent</code> sample does not
          type-check against <code>@copilotkit/runtime</code> 1.89 with the pinned <code>@ag-ui/client@1.0.2</code>{" "}
          (runtime types against 1.0.5) — same issue as the shared route (README §9).
        </>,
      ]}
    />
  );
}
