import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/prebuilt-components/popup" />

      <Panel title="What it demonstrates" description="A floating launcher bubble that opens an overlay chat window on top of the page, leaving the layout untouched.">
        <TryIt
          prompts={["Write me a quick limerick."]}
          expect={
            <>
              The popup is open on load (<code>defaultOpen</code>) with the placeholder &quot;Ask the popup anything...&quot; and pills Say hi / Limerick / Is 17 prime?. Send the prompt — a reply streams. Close it — the &quot;Popup demo&quot; page underneath never moved; the bubble reopens the same conversation.
            </>
          }
          fail="Placeholder is the default (labels ignored), the page reflows when it opens, or it reopens empty."
        />
      </Panel>

      <Panel title="Implementation" description="Read from disk. page.tsx is the doc's snippet; the three helpers are the showcase demo components the doc names.">
        <div className="space-y-4">
          <SourceCode file="frontend/src/app/prebuilt-components/popup/demo-chat/page.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/popup/demo-chat/main-content.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/popup/demo-chat/suggestions-mount.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/popup/demo-chat/suggestions.ts" />
          <SourceCode file="backend/src/agents/getting-started.ts" region="prebuilt" />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            <code>&lt;MainContent /&gt;</code> and <code>&lt;Suggestions /&gt;</code> are left to the reader;
            they were copied from the CopilotKit showcase (<code>demos/prebuilt-popup/</code>). Their shadcn
            colour tokens were swapped for Tailwind classes because this app has no shadcn theme.
          </li>
          <li>
            The snippet nests its own <code>&lt;CopilotKit&gt;</code>; here it sits inside the root provider,
            so the Inspector is re-pointed to it (harness glue: <code>enableInspector</code>).
          </li>
          
        </ul>
      </Panel>
    </div>
  );
}
