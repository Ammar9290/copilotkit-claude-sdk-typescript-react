import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/frontend-tools" />

      <Panel title="What it demonstrates">
        <P>
          A tool that executes in the browser. <code>useFrontendTool</code> registers <code>change_background</code>; when Claude
          calls it, the handler sets React state and the page background changes, and <code>{`{ status: "success" }`}</code>{" "}
          goes back to the model as the tool result. <code>useFrontendTools</code> registers one <code>open_&lt;report&gt;</code>{" "}
          tool per report from state — add a report and a new tool exists on the next run.
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["Change the background to a blue gradient.", "Open the Q3 revenue report.", "(press Add NPS report) Open the NPS survey report."]}
            expect="The page background turns into a blue gradient and the “current background” line shows the CSS value; “open report” changes to /reports/q3-revenue, then /reports/nps after adding it. The agent confirms in the sidebar."
            fail="The agent says it cannot change the background (tool never reached the model), or the reply arrives but the background stays the same (handler not run)."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/frontend-tools/demo-chat/page.tsx" region="doc" />
        <div className="mt-4">
          <SourceCode file="frontend/src/app/frontend-tools/demo-chat/suggestions.ts" />
        </div>
      </Panel>
      <Panel title="Backend">
        <P>
          The agent is a plain <code>ClaudeAgentAdapter</code>; the doc&apos;s <code>buildTools</code> is compiled here but the doc&apos;s
          own Messages-API server that uses it is not published.
        </P>
        <div className="mt-3">
          <SourceCode file="backend/src/agents/threads-streams.ts" region="build-tools" />
        </div>
      </Panel>

      <Discrepancies
        items={[
          <>The page sample imports <code>Background</code>, <code>DEFAULT_BACKGROUND</code> (<code>./background</code>) and <code>useFrontendToolsSuggestions</code> (<code>./suggestions</code>); none are published, so the harness supplies minimal versions.</>,
          <>The page sample imports <code>CopilotKit</code> but the shown code never mounts it; this demo runs under the app&apos;s root provider with <code>{`<CopilotSidebar agentId="frontend-tools" />`}</code>.</>,
          <>Step 1&apos;s <code>buildTools</code> belongs to an unpublished server that calls the Anthropic Messages API directly. The same step says the published <code>ClaudeAgentAdapter</code> needs no conversion, which is what runs here (tools surface as <code>mcp__ag_ui__change_background</code>).</>,
          <><code>useFrontendTools</code> sample: <code>reports</code> and <code>navigate</code> are undefined in the doc. Ids with <code>-</code> are mapped to <code>_</code> for the tool name.</>,
        ]}
      />
    </>
  );
}
