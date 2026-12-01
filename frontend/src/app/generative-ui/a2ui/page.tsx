import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/a2ui" />

      <Panel
        title="What it demonstrates"
        actions={
          <Link href="/generative-ui/a2ui/demo-chat" className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open the demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A2UI v0.9 through the <code>a2ui</code> prop: the agent draws a declarative surface
          (createSurface → updateComponents → updateDataModel) and the built-in renderer turns it
          into cards, rows, charts. The page offers two ways to switch it on, and the demo has one
          section for each: <strong>A</strong> — a <code>createCatalog</code> catalog passed to the
          provider, runtime untouched; <strong>B</strong> — no catalog, the runtime gets{" "}
          <code>a2ui: &#123; injectA2UITool: true &#125;</code> and the basic catalog draws. Two
          toggles apply the page&apos;s <code>.a2ui-surface</code> color variables and a{" "}
          <code>.dark</code> ancestor.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "Show me a sales dashboard: three KPI metrics, revenue by region as a pie chart, and a table of the top 4 reps vs quota",
              "Show a card with the status of our 3 services (API, DB, Queue)",
            ]}
            expect="A: an .a2ui-surface with the custom catalog's Metric / PieChart / DataTable components (data-testid declarative-*) appears in the chat. B: the same prompt draws a surface from basic components (Card, Text, Row…). Toggling .dark keeps cards readable."
            fail="JSON or a tool result printed as text means the A2UI middleware never ran (neither catalog nor runtime a2ui reached the run). No tool call at all means render_a2ui was not injected."
          />
        </div>
      </Panel>

      <Panel title="Setup A — catalog on the provider">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/generative-ui/a2ui/demo-chat/page.tsx", region: "provider-catalog" },
            { file: "frontend/src/app/generative-ui/a2ui/a2ui/catalog.ts" },
            { file: "frontend/src/app/api/copilotkit-a2ui/[[...slug]]/route.ts" },
          ]}
          note="definitions.ts / renderers.tsx are the Dynamic Schema page's 3-file split (that sub-page is linked from here but is off the sidebar)."
        />
      </Panel>

      <Panel title="Setup B — runtime injection, no catalog">
        <SourceCode file="frontend/src/app/api/copilotkit-a2ui-inject/[[...slug]]/route.ts" />
      </Panel>

      <Panel title="Colors and dark mode">
        <SourceCode file="frontend/src/app/generative-ui/a2ui/demo-chat/page.tsx" region="colors" />
      </Panel>

      <Panel title="Agents">
        <SourceCode file="backend/src/agents/genui-declarative.ts" />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The page shows only the <strong>Python</strong> <code>copilotkit.a2ui</code> helpers
            (<code>create_surface</code>, <code>update_components</code>…). There is no TypeScript
            equivalent for a Claude Agent SDK agent, so both sections rely on the runtime-injected
            tool instead of agent-authored operations.
          </li>
          <li>
            &quot;Customize or opt out&quot; says to add the tool yourself with{" "}
            <code>getA2UITools()</code> in TypeScript. The only package exporting it is{" "}
            <code>@ag-ui/langgraph</code>; nothing exists for the Claude Agent SDK, so the opt-out /
            fixed-schema path is not implemented here.
          </li>
          <li>
            <code>myCatalog</code> is not defined on this page (&quot;build it as shown in Dynamic
            Schema&quot;); it is taken from that sub-page&apos;s definitions/renderers/catalog split.
          </li>
          <li>Agent ids, runtime URLs and the two-section switcher are harness glue.</li>
        </ul>
        <div className="mt-4">
          <Callout tone="info" title="A2UI v1.0">
            <p>
              The page points to <Link href="/generative-ui/components" className="underline">Components and surfaces</Link>{" "}
              for A2UI 1.0 with your own components.
            </p>
          </Callout>
        </div>
      </Panel>
    </>
  );
}
