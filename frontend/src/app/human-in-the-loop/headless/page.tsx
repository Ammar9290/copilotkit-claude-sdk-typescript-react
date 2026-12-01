import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/human-in-the-loop/headless" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The agent&apos;s question is answered outside the chat. A{" "}
          <code>useFrontendTool</code> handler for <code>schedule_meeting</code>{" "}
          returns a Promise. Its <code>resolve</code> is stored in a ref keyed
          by tool-call id, and the handler raises a <code>pending</code> React
          state. An app surface on the left renders the picker from that
          state. <code>render: () =&gt; null</code> keeps the chat transcript
          clean. Clicking a slot resolves the Promise, the picker disappears,
          and the agent continues.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Book an intro call with the sales team to discuss pricing."]}
            expect="A “Pick a time” dialog appears in the LEFT app surface, and nothing appears in the chat. After you click a slot the dialog disappears, the surface shows “Last answer: Picked …”, and the agent confirms that time in the chat."
            fail="A picker or tool card shows up inside the chat: render isn't null. Or the dialog never appears: the tool never reached the model. Or the agent never replies after the click: the Promise never resolved."
          />
        </div>
      </Panel>

      <Panel title="Frontend">
        <SourceCode file="frontend/src/app/human-in-the-loop/headless/demo-chat/page.tsx" />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="warn" title="The page publishes no code for this framework">
            The only snippet is skipped (&quot;region
            &apos;headless-promise-primitives&apos; missing in
            claude-sdk-typescript::interrupt-headless&quot;). The demo is
            rebuilt line by line from the page&apos;s prose:{" "}
            <code>useFrontendTool</code> with a Promise handler, resolvers in a
            ref keyed by tool-call id, <code>setPending</code> inside the
            handler, and <code>render: () =&gt; null</code>.
          </Callout>
          <Callout tone="warn" title="The showcase file behind the Code tab uses a different mechanism">
            The showcase&apos;s <code>interrupt-headless/page.tsx</code> (copied
            below, unchanged and not routed) has a{" "}
            <code>headless-useinterrupt-primitives</code> region, not{" "}
            <code>headless-promise-primitives</code>. It subscribes to the
            agent and waits for a CUSTOM <code>on_interrupt</code> event, then
            resumes with <code>forwardedProps.command.resume</code>. The Claude
            adapter never emits that event (see the useInterrupt route), so
            that file can&apos;t work against this backend. The page&apos;s
            prose describes the version that does work.
          </Callout>
        </div>
      </Panel>

      <Panel title="Showcase file (reference, not routed)">
        <SourceCodeGroup files={[{ file: "frontend/src/app/human-in-the-loop/headless/showcase-version.tsx" }]} />
      </Panel>
    </>
  );
}
