import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/tool-based" />

      <Panel
        title="What it demonstrates"
        actions={
          <Link href="/generative-ui/tool-based/demo-chat" className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A React component registered with <code>useComponent</code> becomes a frontend tool. The model
          fills its Zod-typed props as tool arguments and the chat renders the component inline — no
          handler, no backend tool. The demo has two tabs: the stock <code>&lt;CopilotChat /&gt;</code>, and a
          hand-rolled headless message list that only shows the chart because each assistant message is
          passed through <code>&lt;CopilotChatToolCallsView /&gt;</code>.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Show me a bar chart of quarterly sales: Q1 120, Q2 150, Q3 90, Q4 200"]}
            expect="A Recharts bar chart card titled with the quarterly sales, 4 bars, inline in the chat — in both tabs (switch to the headless tab and ask again)."
            fail="Prose only (the tool was not offered/called), or in the headless tab an empty assistant bubble (CopilotChatToolCallsView not rendering the call)."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/generative-ui/tool-based/demo-chat/page.tsx" },
            { file: "frontend/src/app/generative-ui/tool-based/bar-chart.tsx" },
          ]}
          note={
            <>
              <code>barChartPropsSchema</code>, the <code>useComponent</code> call and the{" "}
              <code>CopilotChatToolCallsView</code> line are the doc&apos;s, verbatim. <code>BarChart</code> itself is
              this repo&apos;s (the doc calls it &quot;your own React component&quot; and does not publish it).
            </>
          }
        />
      </Panel>

      <Panel title="Backend">
        <p className="mb-3 text-sm text-slate-700 dark:text-slate-300">
          A plain <code>ClaudeAgentAdapter</code> (<code>tools: []</code>). The adapter turns the run
          input&apos;s frontend tools into its own <code>ag_ui</code> MCP server, so nothing is registered
          server-side.
        </p>
        <SourceCode file="backend/src/agents/genui-controlled-open.ts" />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            Step 1 (&quot;Forward browser tools to Claude&quot;) publishes a <code>buildTools()</code> that converts
            AG-UI tools to Messages API schemas for the doc demo&apos;s <em>direct Anthropic</em> path. The same step
            then says the published <code>ClaudeAgentAdapter</code> needs no such conversion. This harness serves
            the agent through the adapter only, so <code>buildTools()</code> has no caller here and is not carried.
          </li>
          <li>
            <code>BarChart</code> (Recharts) is never published; written here against the doc&apos;s schema.
          </li>
          <li>
            The adapter registers frontend tools as <code>mcp__ag_ui__render_bar_chart</code> but strips the
            prefix in the AG-UI <code>TOOL_CALL_START</code> it emits, so the browser sees{" "}
            <code>render_bar_chart</code> and <code>useComponent</code> matches (verified in the browser).
          </li>
        </ul>
        <div className="mt-3">
          <Callout tone="info">
            Headless send plumbing (<code>agent.addMessage</code> + <code>copilotkit.runAgent</code>) is harness
            glue — the doc only shows the <code>CopilotChatToolCallsView</code> line.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
