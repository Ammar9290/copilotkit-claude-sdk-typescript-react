import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/a2ui/fixed-schema" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A pre-authored A2UI schema (the page&apos;s <code>flight_schema.json</code>) kept on the agent side. The
          agent&apos;s backend <code>display_flight</code> tool supplies only the data and returns an{" "}
          <code>a2ui_operations</code> container; the runtime has <code>injectA2UITool: false</code>, so that tool
          is the only drawing path, and the provider&apos;s 5-component catalog renders the flight card.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Find me a flight from SFO to JFK on United for $289"]}
            expect="A flight card in the chat: SFO → JFK, the United badge and $289, with a Book flight button."
            fail="Text only, or a card showing [object Object] / React error #31, means the surface did not render as the page says."
          />
        </div>
      </Panel>

      <Panel title="Frontend: provider and catalog">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/generative-ui/a2ui/fixed-schema/_demo/page.tsx" },
            { file: "frontend/src/app/generative-ui/a2ui/fixed-schema/_demo/a2ui/definitions.ts" },
            { file: "frontend/src/app/generative-ui/a2ui/fixed-schema/_demo/a2ui/renderers.tsx" },
            { file: "frontend/src/app/generative-ui/a2ui/fixed-schema/_demo/a2ui/catalog.ts" },
            { file: "frontend/src/app/generative-ui/a2ui/fixed-schema/_demo/_components/doc-gaps.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Runtime">
        <SourceCode file="frontend/src/app/api/copilotkit-a2ui-fixed-schema/[[...slug]]/route.ts" />
      </Panel>

      <Panel title="Agent: schema, tool and operations">
        <SourceCodeGroup
          files={[
            { file: "backend/src/agents/genui-declarative/a2ui-fixed-prompt.ts" },
            { file: "backend/src/agents/genui-declarative/a2ui_schemas/flight_schema.json" },
            { file: "backend/src/agents/genui-declarative.ts" },
          ]}
        />
      </Panel>
    </>
  );
}
