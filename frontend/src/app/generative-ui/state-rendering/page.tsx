import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/state-rendering" />

      <Panel
        title="What it demonstrates"
        actions={
          <Link href="/generative-ui/state-rendering/demo-chat" className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The backend owns a piece of agent state (<code>notes</code>) and changes it from a backend tool (
          <code>set_notes</code>). The doc bridge emits a <code>STATE_SNAPSHOT</code> after the tool result, and
          the page re-renders from <code>useAgent(&#123; updates: [OnStateChanged, …] &#125;).agent.state</code> — in a
          side panel and, via <code>messageView.children</code>, inside the chat. Preferences flow the other way:
          you set them in the panel and the doc&apos;s <code>buildPreferencesPreamble</code> puts them in the system
          prompt.
        </p>
        <div className="mt-4 space-y-4">
          <TryIt
            prompts={["Remember that I like hiking and that my favourite colour is green."]}
            expect="A LIVE badge while running, then two notes in the side panel's notes list and in a dashed box under the messages; the raw state shows notes: [...]."
            fail="The reply says it remembered but the notes list stays 'No notes yet' (no STATE_SNAPSHOT reached the page)."
          />
          <TryIt
            prompts={["Write a short poem."]}
            expect="The doc's own check: a poem appears in `document`. With this page's backend it does not — see the discrepancies."
          />
        </div>
      </Panel>

      <Panel title="The demo (frontend)">
        <SourceCode file="frontend/src/app/generative-ui/state-rendering/demo-chat/page.tsx" />
      </Panel>

      <Panel title="The backend">
        <SourceCodeGroup
          files={[
            { file: "backend/src/agents/genui-controlled-open/shared-state-read-write-prompt.ts" },
            { file: "backend/src/agents/genui-controlled-open.ts", region: "state-rendering" },
            { file: "backend/src/claude-agent-sdk-adapter.ts", region: "run" },
          ]}
          note="shared-state-read-write-prompt.ts, the route body and the set_notes branch are the doc's. runAgenticLoop and the executeBackendTool signature are harness (never published)."
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            <strong>Backend and frontend samples describe different agents.</strong> The backend steps build the{" "}
            <code>shared-state-read-write</code> agent that writes <code>notes</code>; the frontend steps subscribe to{" "}
            <code>agentId: &quot;shared-state-streaming&quot;</code> and read <code>document</code>, and the page&apos;s
            check (&quot;ask the agent to write a short poem&quot;) depends on that other agent. Nothing on this page
            writes <code>document</code>, so that check cannot pass against the page&apos;s own backend. The demo renders{" "}
            <code>notes</code> (the key the published backend writes) and also shows <code>document</code> to make the gap
            visible.
          </li>
          <li>
            The in-chat sample reads <code>state.searches</code>, a third key no backend on the page writes; the demo
            renders <code>notes</code> in that slot instead.
          </li>
          <li>
            <code>runAgenticLoop</code>, <code>executeBackendTool</code>&apos;s signature, <code>hasHeader</code>,{" "}
            <code>hasStructuredUserContent</code> and the direct Messages-API fallback are referenced but never defined.
            <code>shouldUseClaudeAgentSdk</code> is published but only routes between the SDK path and that unpublished
            fallback, so it is not carried; the SDK path is always taken.
          </li>
          <li>
            Agent id: <code>state-rendering</code> (harness) — <code>shared-state-streaming</code> belongs to the State
            Streaming route.
          </li>
        </ul>
        <div className="mt-3">
          <Callout tone="info">
            Because <code>input.state</code> is non-empty, the adapter also offers its own{" "}
            <code>ag_ui_update_state</code> tool; the model may use that instead of <code>set_notes</code>. Either path
            lands in <code>agent.state.notes</code>.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
