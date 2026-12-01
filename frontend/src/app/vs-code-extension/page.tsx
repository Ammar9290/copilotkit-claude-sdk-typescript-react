import { Notes } from "@/components/backend-runtime/notes";
import { Panel } from "@/components/ui";

export default function Page() {
  return (
    <Notes
      path="/vs-code-extension"
      premium={
        <>
          The extension (<code>code --install-extension copilotkit.copilotkit</code>) runs inside VS Code; its Hook
          Explorer and A2UI Catalog views cannot be exercised from a web page. Only the runtime side of its AG-UI
          Inspector is testable here.
        </>
      }
      what={
        <>
          <p>
            The doc describes three sidebars: CopilotKit Hooks (live previews of render hooks), A2UI Catalog (fixture
            previews) and AG-UI Inspector. The last one is an SSE client of <code>{"{runtimeUrl}"}/cpk-debug-events</code>
            . The demo opens that exact stream on the shared runtime and lists each event the extension would show,
            next to a chat that produces events.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Say hello in one sentence."],
        expect:
          "The stream state reads 'open' and RUN_STARTED, TEXT_MESSAGE_* and RUN_FINISHED rows (agent default) arrive while the reply streams. Events from other tabs/routes on the shared runtime appear too — the bus is runtime-wide.",
        fail: "State 'error' or no rows during a run: the runtime does not serve /cpk-debug-events at this base path.",
      }}
      sources={[{ file: "frontend/src/app/vs-code-extension/demo-chat/page.tsx" }]}
      discrepancies={[
        <>
          Verified: <code>GET /api/copilotkit/cpk-debug-events</code> answers <code>200 text/event-stream</code> with{" "}
          <code>: connected</code> and then one <code>{"{ timestamp, agentId, threadId, runId, event }"}</code> frame per
          AG-UI event, matching the doc&apos;s description. It is not listed in the Runtime HTTP endpoints page&apos;s
          route table.
        </>,
        <>
          The stream has no auth or scoping of its own: it carries every agent&apos;s events (including full run inputs)
          for the whole runtime. The doc points to a &quot;production guard&quot; on the Event Inspector page, which is
          out of this group&apos;s scope.
        </>,
      ]}
    >
      <Panel title="Fixture files from the doc">
        <p className="text-sm text-slate-600">
          The JSON / TS fixture samples only have meaning inside the extension&apos;s A2UI Catalog preview; they are not
          reproduced as files here.
        </p>
      </Panel>
    </Notes>
  );
}
