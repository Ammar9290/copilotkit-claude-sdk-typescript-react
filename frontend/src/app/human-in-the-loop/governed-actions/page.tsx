import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/human-in-the-loop/governed-actions" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A policy checkpoint in front of side effects. The agent proposes a{" "}
          <code>GovernedAction</code> envelope (summary, tool, reference,
          verdict, arguments). <code>GovernedActionCard</code> shows it, and the
          side effect only happens if the user approves. The page gives two
          wirings, and both are mounted. In <em>Inline</em>{" "}
          (<code>useInterrupt</code>) the agent emits an interrupt. In{" "}
          <em>tool-call</em> (<code>useHumanInTheLoop</code>) the model calls{" "}
          <code>approve_governed_action</code>.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link href="/human-in-the-loop/governed-actions/probe" target="_blank" className="rounded-md border border-slate-300 px-3 py-1.5 dark:border-slate-700">
            Open the inline-interrupt probe ↗
          </Link>
        </div>
        <div className="mt-4">
          <TryIt
            prompts={["Send an email to alice@example.com with the subject 'Q4 numbers' saying the report is attached."]}
            expect="The tool-call pattern on the Claude demo: a card reading “User approval required” shows the tool (send_email), the reference (policy:outbound-email) and the JSON arguments, with Approve and run / Reject. Click Reject and the agent says it did not send the email. Approve and it says it was sent (simulated). Inline pattern, on the probe: the same card is filled from interrupt.metadata.action, and Approve resumes with {approved, actionId, reference}."
            fail="The agent says it sent the email with no card shown: the tool wasn't called. Or the card is empty: the envelope is missing fields."
          />
        </div>
      </Panel>

      <Panel title="Frontend — doc code">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/human-in-the-loop/governed-actions/governed-action.tsx" },
            { file: "frontend/src/app/human-in-the-loop/governed-actions/GovernedDemo.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Backend">
        <SourceCodeGroup files={[{ file: "backend/src/agents/interactivity.ts", region: "hitl-prompts" }]} note="`governed-actions` is a plain Claude agent. `governed-actions-probe` is interrupt-probe.ts in its standard-outcome mode." />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="info" title="Not a premium page">
            Nothing on the page needs Intelligence or a license. It is plain
            frontend HITL and runs on the shared runtime.
          </Callout>
          <Callout tone="warn" title="Inline useInterrupt pattern: can't fire on Claude">
            The adapter never emits an interrupt (see the useInterrupt
            route), so <code>GovernedActionApproval</code> stays silent on the
            Claude agent. The page only shows a LangGraph Python backend for
            it. The probe confirms the doc&apos;s component works once a
            backend emits a standard interrupt.
          </Callout>
          <Callout tone="warn" title="Type error in the doc sample">
            <code>GovernedActionApproval</code>&apos;s render returns{" "}
            <code>null</code> when there is no action, but{" "}
            <code>useInterrupt</code>&apos;s <code>render</code> is typed{" "}
            <code>(props) =&gt; ReactElement</code> in 1.89, so the sample
            fails <code>tsc</code>. We keep it as published, with a marked{" "}
            <code>@ts-expect-error</code>. It runs fine.
          </Callout>
          <Callout tone="info" title="The card disappears after the decision">
            The tool-call sample&apos;s render returns <code>null</code> unless{" "}
            <code>status === ToolCallStatus.Executing</code>. As soon as you
            click Approve or Reject, the card leaves the transcript, so there
            is no visible record of the decision (only the agent&apos;s reply).
            That matches the sample as written, but it works against the
            page&apos;s own &quot;auditable&quot; guardrail.
          </Callout>
          <Callout tone="info" title="No agent prompt published">
            The tool-call pattern needs the model to build the envelope
            itself (id, reference, verdict). The page gives no prompt for
            that, so <code>GOVERNED_ACTIONS_PROMPT</code> is harness code. The
            server-side policy check the guardrails recommend is not part of
            the doc code and is not implemented. Here the verdict comes from
            the model.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
