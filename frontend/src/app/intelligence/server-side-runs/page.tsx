import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/server-side-runs" />

      <Panel title="What it demonstrates">
        <P>
          <code>runAgentInThread</code> called from Next server actions — no browser attached to the run — against the same
          Intelligence runtime the browser uses. The run is stored in the thread, so opening that thread in the chat on the
          right replays it. Extra buttons exercise the doc&apos;s history function, abort, and busy-thread behaviour.
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["Server run → new thread", "Continue selected (history fn)", "Run + abort after 4s", "Two runs, one thread"]}
            expect="New thread: JSON with ok: true and an assistant message in newMessages; the thread opens on the right showing “Summarize what changed today” plus the reply, and appears in Your threads. History fn reports historyLength ≥ 2. Abort returns stopped: true. Two runs: one ok, the other rejected as busy."
            fail="ok: false with a PlatformRequestError / ThreadRunError in the result box, or a chat that opens empty (run not stored)."
          />
        </div>
      </Panel>

      <Callout tone="premium" title="Requires CopilotKit Intelligence">
        Needs an Intelligence-connected runtime; uses this repo&apos;s project key.
      </Callout>

      <Panel title="Server actions (runAgentInThread)">
        <SourceCode file="frontend/src/app/intelligence/server-side-runs/demo-chat/actions.ts" />
      </Panel>
      <Panel title="The demo page">
        <SourceCode file="frontend/src/app/intelligence/server-side-runs/demo-chat/page.tsx" />
      </Panel>

      <Discrepancies
        items={[
          <>The doc&apos;s <code>agent: assistant.clone()</code> does not type-check: <code>HttpAgent</code> from the docs-pinned <code>@ag-ui/client@1.0.2</code> is not assignable to the runtime&apos;s <code>AbstractAgent</code> (1.0.5). Same type-only gap as the runtime&apos;s agents map; marked with <code>@ts-expect-error</code>.</>,
          <><code>agentId: &quot;assistant&quot;</code> → <code>threads-agent</code> so the stored runs show up for the browser demos&apos; agent.</>,
          <>The doc&apos;s subscriber writes to <code>process.stdout</code>; the demo counts the streamed characters instead so the result is visible.</>,
        ]}
      />
    </>
  );
}
