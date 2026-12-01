import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/shared-state/rendering-in-app" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <code>agent.state</code> rendered in the main view instead of the
          chat. The doc&apos;s <code>&lt;Canvas&gt;</code> calls{" "}
          <code>useAgent()</code> with no id. That resolves to the{" "}
          <code>default</code> agent of a nested{" "}
          <code>&lt;CopilotKit runtimeUrl=&quot;/api/copilotkit&quot;&gt;</code>,
          which is the Quickstart agent at <code>POST /</code>. The canvas
          seeds its initial items, the sidebar chat drives the same agent, and
          a <code>toggleItem</code> write-back closes the loop. The agent has
          no backend tools: it writes state with the adapter&apos;s built-in{" "}
          <code>ag_ui_update_state</code> tool.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={['Add a task called "Write the launch post".', "(tick “Build a prototype” in the harness row) Which tasks are done?"]}
            expect="1: a third item, “Write the launch post”, appears in the canvas list. 2: the agent names both items now marked done, including the one you ticked in the UI."
            fail="The agent says it added the task but the list doesn't change: no STATE_SNAPSHOT came back. Or the agent only names “Research user needs”: the UI write didn't reach the next run."
          />
        </div>
      </Panel>

      <Panel title="Frontend — doc code">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/shared-state/rendering-in-app/Canvas.tsx" },
            { file: "frontend/src/app/shared-state/rendering-in-app/demo-chat/page.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Backend">
        <SourceCodeGroup files={[{ file: "backend/src/agent-server.ts", region: "quickstart" }]} note="No route-specific backend: the doc's sample uses the default agent." />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="info" title="How the agent writes state here">
            The page says the agent updates state &quot;from a tool call, node
            transition, or streamed update&quot;. With the Quickstart agent,
            the only route is the adapter&apos;s automatic{" "}
            <code>ag_ui_update_state</code> tool. The adapter adds it whenever{" "}
            <code>input.state</code> is non-empty, and it does a shallow merge.
            No doc page for this framework names that tool.
          </Callout>
          <Callout tone="info" title="Harness additions">
            The doc gives no CSS for <code>app-shell</code> /{" "}
            <code>canvas</code>, so this demo adds a few inline rules. The doc
            shows <code>toggleItem</code> as a bare function; the{" "}
            <code>ToggleItems</code> row calls it from buttons. The handler
            needs one <code>(it: Item)</code> annotation, because{" "}
            <code>agent.state</code> is untyped and{" "}
            <code>noImplicitAny</code> rejects the bare <code>it</code>.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
