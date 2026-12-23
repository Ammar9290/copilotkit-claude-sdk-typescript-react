import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/a2ui/dynamic-schema" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Bring-your-own-catalog generative UI: the page&apos;s dashboard catalog (Card, StatusBadge, Metric,
          InfoRow, DataTable, PrimaryButton, PieChart, BarChart) is passed on the provider with{" "}
          <code>a2ui=&#123;&#123; catalog: myCatalog &#125;&#125;</code>. That auto-enables A2UI and injects{" "}
          <code>generate_a2ui</code>, so the runtime has no <code>a2ui</code> block; the agent composes the
          surface from the catalog on each turn.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Show me my sales dashboard for this quarter"]}
            expect="A dashboard surface in the chat, drawn with the catalog's components (metrics, charts, a table)."
            fail="A plain text answer means no surface was drawn (generate_a2ui not called or not injected)."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/generative-ui/a2ui/dynamic-schema/_demo/page.tsx" />
      </Panel>

      <Panel
        title="The three-file catalog"
        description="definitions and catalog are the page's verbatim; renderers is the page's object plus the imports and helpers it never shows."
      >
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/generative-ui/a2ui/dynamic-schema/_demo/a2ui/definitions.ts" },
            { file: "frontend/src/app/generative-ui/a2ui/dynamic-schema/_demo/a2ui/renderers.tsx" },
            { file: "frontend/src/app/generative-ui/a2ui/dynamic-schema/_demo/a2ui/catalog.ts" },
            { file: "frontend/src/app/generative-ui/a2ui/dynamic-schema/_demo/_components/doc-gaps.tsx" },
            { file: "frontend/src/app/generative-ui/a2ui/dynamic-schema/_demo/chat.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Its own runtime (not shown on the page)">
        <SourceCode file="frontend/src/app/api/copilotkit-declarative-gen-ui/[[...slug]]/route.ts" />
      </Panel>
    </>
  );
}
