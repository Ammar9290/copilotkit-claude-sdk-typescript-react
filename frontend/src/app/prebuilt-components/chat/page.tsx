import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/prebuilt-components/chat" />

      <Panel
        title="What it demonstrates"
        description="The base inline chat: no launcher or docked chrome — it fills whatever box you put it in. Mounted under its own <CopilotKit agent=&quot;agentic_chat&quot;>, as the doc's demo does."
      >
        <TryIt
          prompts={["Write a short sonnet about AI.", "(or click the “Tell me a joke” suggestion pill)"]}
          expect={
            <>
              The chat fills the centre column with three suggestion pills (Write a sonnet / Tell me a
              joke / Is 17 prime?). Sending a message streams a reply from the <code>agentic_chat</code>{" "}
              agent; the pills stay available afterwards (<code>available: &quot;always&quot;</code>).
            </>
          }
          fail="No pills (useConfigureSuggestions not registered on this provider), or the message never gets a reply (agent id not on the runtime)."
        />
      </Panel>

      <Panel title="Implementation" description="Read from disk.">
        <div className="space-y-4">
          <SourceCode file="frontend/src/app/prebuilt-components/chat/demo-chat/page.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/chat/demo-chat/suggestions.ts" />
          <SourceCode file="backend/src/agents/getting-started.ts" region="prebuilt" />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            <code>useAgenticChatSuggestions</code> is called but not shown on the page; its source was
            taken from the CopilotKit showcase (<code>demos/agentic-chat/suggestions.ts</code>) — a thin
            wrapper over <code>useConfigureSuggestions</code>, as the page says.
          </li>
          <li>
            The page&apos;s provider snippet mounts a second <code>&lt;CopilotKit&gt;</code>; in this app it
            is nested inside the root provider, so the Inspector is re-pointed to it (harness glue:{" "}
            <code>enableInspector</code>).
          </li>
          <li>
            The props table lists <code>messageView</code>, <code>input</code>, <code>scrollView</code>,{" "}
            <code>suggestionView</code>, <code>welcomeScreen</code>, <code>labels</code> — not exercised
            here; the Custom Look and Feel routes cover slots.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
