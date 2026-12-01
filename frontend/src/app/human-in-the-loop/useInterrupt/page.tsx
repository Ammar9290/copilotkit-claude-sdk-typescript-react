import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/human-in-the-loop/useInterrupt" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The page&apos;s <code>gen-ui-interrupt</code> sample: a{" "}
          <code>useInterrupt(&#123; renderInChat: true &#125;)</code> renderer that
          parses <code>event.value</code> into <code>&#123; topic, attendee, slots &#125;</code>{" "}
          and shows a time picker. <code>resolve(...)</code> resumes the run.
          The demo runs the doc code against a real Claude agent. A harness
          probe runs the <em>same component</em> against a backend that
          really does interrupt.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link href="/human-in-the-loop/useInterrupt/probe" target="_blank" className="rounded-md border border-slate-300 px-3 py-1.5 dark:border-slate-700">
            Open the harness probe ↗
          </Link>
        </div>
        <div className="mt-4">
          <TryIt
            prompts={["Book an intro call with the sales team to discuss pricing."]}
            expect="On the doc's demo (Claude), per the doc: a time picker appears in the chat. On the probe: the picker appears, you click a slot, it shows “Booked for …”, and a reply follows: “Probe resumed with: {chosen_time…}”."
            fail="What actually happens on the doc's demo: no picker ever appears. Claude answers in plain text (it asks for a time or says it can't book), because nothing in this stack ever emits an interrupt."
          />
        </div>
      </Panel>

      <Panel title="Frontend — doc code">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/human-in-the-loop/useInterrupt/GenUiInterruptDemo.tsx" },
            { file: "frontend/src/app/human-in-the-loop/_shared/interrupt-fallback-slots.ts" },
          ]}
        />
      </Panel>

      <Panel title="Backend">
        <SourceCodeGroup
          files={[
            { file: "backend/src/agents/interactivity.ts", region: "hitl-prompts" },
            { file: "backend/src/agents/interactivity/interrupt-probe.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="warn" title="Broken: the doc's code can't fire on this framework">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                The page contradicts itself. Its prose says this framework
                can&apos;t pause mid-tool, so the demo uses{" "}
                <code>useHumanInTheLoop</code> with a{" "}
                <code>schedule_meeting</code> tool. Its code sample uses{" "}
                <code>useInterrupt</code> and registers no tool at all.
              </li>
              <li>
                The backend snippet is missing from the page (&quot;region
                &apos;backend-tool-call&apos; missing&quot;).
              </li>
              <li>
                <code>@ag-ui/claude-agent-sdk@0.0.6</code> never emits an{" "}
                <code>on_interrupt</code> CUSTOM event or a{" "}
                <code>RUN_FINISHED</code> with{" "}
                <code>outcome.type: &quot;interrupt&quot;</code>; its only{" "}
                <code>interrupt</code> symbol is the query-abort method. So{" "}
                <code>useInterrupt</code> never renders, and the model has no
                tool to call either.
              </li>
              <li>
                The showcase&apos;s runtime route has a comment saying this
                demo &quot;uses useFrontendTool with an async handler&quot;.
                Its page does not. The showcase is in the same broken state.
              </li>
            </ul>
          </Callout>
          <Callout tone="success" title="The probe works: the hook itself is fine">
            <code>gen-ui-interrupt-probe</code> is a backend with no LLM. It
            emits <code>CUSTOM on_interrupt</code> with a JSON-string value,
            as the custom-event flow section describes. The same doc
            component renders the picker, and <code>resolve()</code> resumes
            with <code>forwardedProps.command.resume</code>. So the gap is on
            the agent side, not in <code>useInterrupt</code>.
          </Callout>
          <Callout tone="info" title="Files the sample imports but doesn't print">
            <code>generateFallbackSlots</code> (<code>../_shared/interrupt-fallback-slots</code>),{" "}
            <code>useGenUiInterruptSuggestions</code> and the card&apos;s{" "}
            <code>_components</code> are copied unchanged from the showcase
            (the page&apos;s Code tab). The final <code>return &lt;CopilotChat/&gt;</code>{" "}
            of <code>Chat</code> is not printed on the page and also comes
            from the showcase.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
