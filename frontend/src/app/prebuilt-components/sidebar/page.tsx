import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/prebuilt-components/sidebar" />

      <Panel title="What it demonstrates" description="A docked chat that sits beside the page and slides in/out from its launcher; on ≥768px it pushes the page body over rather than covering it.">
        <TryIt
          prompts={["Give me a fun fact."]}
          expect={
            <>
              The sidebar is open on load (<code>defaultOpen</code>) with pills Say hi / Fun fact / Is 17 prime?. Send the prompt — a reply streams. Close it with the header ✕: the &quot;Sidebar demo&quot; content re-centres to full width. Reopen it from the launcher — the conversation is still there.
            </>
          }
          fail="Sidebar starts closed, overlaps the content instead of shifting it, or reopens empty."
        />
      </Panel>

      <Panel title="Implementation" description="Read from disk. page.tsx is the doc's snippet; the three helpers are the showcase demo components the doc names.">
        <div className="space-y-4">
          <SourceCode file="frontend/src/app/prebuilt-components/sidebar/demo-chat/page.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/sidebar/demo-chat/main-content.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/sidebar/demo-chat/suggestions-mount.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/sidebar/demo-chat/suggestions.ts" />
          <SourceCode file="backend/src/agents/getting-started.ts" region="prebuilt" />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            <code>&lt;MainContent /&gt;</code> and <code>&lt;Suggestions /&gt;</code> are left to the reader;
            they were copied from the CopilotKit showcase (<code>demos/prebuilt-sidebar/</code>). Their shadcn
            colour tokens were swapped for Tailwind classes because this app has no shadcn theme.
          </li>
          <li>
            The snippet nests its own <code>&lt;CopilotKit&gt;</code>; here it sits inside the root provider,
            so the Inspector is re-pointed to it (harness glue: <code>enableInspector</code>).
          </li>
          <li>The doc says the open sidebar adds a margin to the page <em>body</em>. In this harness the demo sits inside <code>DemoFrame</code>, so the effect is visible as the main column narrowing.</li>
        </ul>
      </Panel>
    </div>
  );
}
