import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/multi-agent/subagents" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A supervisor Claude agent with three delegation tools:{" "}
          <code>research_agent</code>, <code>writing_agent</code> and{" "}
          <code>critique_agent</code>. Each runs as a backend tool through the
          doc bridge. The tool makes one Messages-API call with its role&apos;s
          system prompt, and records the delegation in{" "}
          <code>state.delegations</code>: once as <code>running</code>, then
          as <code>completed</code> or <code>failed</code>, merged by id. The
          live <code>DelegationLog</code> renders that slot, and inline tool
          cards show each delegation in the chat.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Write a short paragraph about why solar energy is growing."]}
            expect="The delegation log fills in turn: Research, then Writing, then Critique. Each entry appears first as running, then shows its result. The indicator chips switch from dim to fired, the counter reads “3 calls”, and the supervisor finishes with a short summary. This takes 1–3 minutes."
            fail="The supervisor writes the paragraph itself with no log entries: it didn't delegate. Or entries never leave running: the final snapshot didn't arrive."
          />
        </div>
      </Panel>

      <Panel title="Backend">
        <SourceCodeGroup
          files={[
            { file: "backend/src/agents/interactivity/subagents-prompts.ts" },
            { file: "backend/src/agents/interactivity.ts", region: "subagents" },
          ]}
        />
      </Panel>

      <Panel title="Frontend">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/multi-agent/subagents/delegation-log.tsx" },
            { file: "frontend/src/app/multi-agent/subagents/demo-chat/page.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="warn" title="The run loop is described, not published">
            The page lists what each delegation tool does: run the
            sub-agent, record the delegation, return the result. It
            doesn&apos;t print the code. A minimal <code>executeSubagentTool</code>{" "}
            plus <code>invokeSubAgent</code> (region <code>subagents</code>)
            does this on the doc bridge. It matches the showcase&apos;s{" "}
            <code>executeBackendTool</code> branch, plus the merge by id that
            the page&apos;s own warning asks for. The &quot;Built-in
            Agent&quot; <code>STATE_DELTA</code> mentioned on the page
            doesn&apos;t apply here: this bridge emits{" "}
            <code>STATE_SNAPSHOT</code>.
          </Callout>
          <Callout tone="info" title="Types disagree with runtime values">
            The showcase&apos;s <code>Delegation.status</code> is typed{" "}
            <code>&quot;completed&quot;</code> only, but the backend also
            sends <code>&quot;running&quot;</code> and{" "}
            <code>&quot;failed&quot;</code>. The log renders the raw string, so
            all three display.
          </Callout>
          <Callout tone="info" title="Snippet split">
            The page prints <code>SUBAGENT_TOOL_SCHEMAS</code> twice (once
            identically) under the title <code>subagents-prompts.ts</code>, and
            the role prompts once. They are joined into one file here.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
