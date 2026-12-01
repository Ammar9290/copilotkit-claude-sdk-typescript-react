import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/human-in-the-loop" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A pause the model chooses to take. <code>useHumanInTheLoop</code>{" "}
          registers <code>book_call</code> as a frontend tool. When Claude calls
          it, the adapter stops the run at that tool call, and the chat
          renders <code>TimePickerCard</code> inline. <code>respond(...)</code>{" "}
          sends the chosen slot as the tool result, and a follow-up run
          resumes the same Claude session with that answer.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Please book an intro call with the sales team to discuss pricing.", "Schedule a 1:1 with Alice next week to review Q2 goals."]}
            expect="A “Book a call” card with four slots appears in the chat. Clicking one turns it into “Booked for …”, and the agent then confirms that exact time in a new message. “None of these work” gets an acknowledgement instead."
            fail="The agent asks for a time in plain text: the tool never reached the model. Or the card shows but the agent never replies after you click: the tool result was not resumed."
          />
        </div>
      </Panel>

      <Panel title="Frontend — doc code">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/human-in-the-loop/demo-chat/page.tsx" },
            { file: "frontend/src/app/human-in-the-loop/time-picker-card.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Backend">
        <SourceCodeGroup files={[{ file: "backend/src/agents/interactivity.ts", region: "hitl-prompts" }]} note="Agent `hitl-in-chat` is the plain Quickstart adapter; the frontend tool rides in via `input.tools`." />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="info" title="No backend prompt published">
            The page tells the model to call <code>book_call</code>, but it
            publishes no system prompt for this framework. The one-line
            instruction in <code>HITL_IN_CHAT_PROMPT</code> is harness code.
          </Callout>
          <Callout tone="info" title="TimePickerCard">
            The page prints only the card&apos;s props interface. The full
            file is the showcase copy from the page&apos;s Code tab,
            unchanged.
          </Callout>
          <Callout tone="info" title="Pattern 2 (useInterrupt)">
            See <a className="underline" href="/human-in-the-loop/useInterrupt">/human-in-the-loop/useInterrupt</a>.
            The overview itself says interrupts are unavailable on some
            agents. For Claude the useInterrupt route is broken: the adapter
            never emits an interrupt.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
