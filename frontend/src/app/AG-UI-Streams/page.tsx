import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/AG-UI-Streams" />

      <Panel title="What it demonstrates">
        <P>
          The overview&apos;s &ldquo;Verify your first thread&rdquo; check, end to end: a stable <code>threadId</code> (kept in the
          URL), the Threads Drawer, and a chat on the Intelligence runtime. Create a conversation, reload the browser, and the
          recorded AG-UI events replay the full history — the core promise of AG-UI Streams.
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["Remember the number 4471. Reply OK.", "(then) press Reload page", "(then) What number did I ask you to remember?"]}
            expect="After reload the same threadId is in the header, both earlier messages are back in the chat, and the agent answers 4471. The drawer lists the thread with its first message as its name."
            fail="An empty chat after reload (history not replayed), or a different threadId in the header (the id was re-minted)."
          />
        </div>
      </Panel>

      <Callout tone="premium" title="Requires CopilotKit Intelligence">
        Cloud-hosted Intelligence via <code>CPK_INTELLIGENCE_API_KEY</code>. The overview&apos;s <code>npx copilotkit@latest init</code>{" "}
        step creates a new starter app; it is not run here — this repo connects its existing runtime per the Intelligence
        quickstart instead (the overview links to that path for existing apps).
      </Callout>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/AG-UI-Streams/demo-chat/page.tsx" />
      </Panel>
      <Panel title="Runtime">
        <SourceCode file="frontend/src/components/threads-streams/threads-runtime.ts" region="runtime" />
        <div className="mt-4">
          <SourceCode file="frontend/src/app/api/copilotkit-threads/[[...slug]]/route.ts" />
        </div>
      </Panel>

      <Discrepancies
        items={[
          <>This page was the old &ldquo;Rich Threads&rdquo; overview; the Inspector step still calls its pane <strong>Rich Threads</strong> while the page is titled AG-UI Streams.</>,
          <>The page has no code of its own beyond <code>npx copilotkit@latest init</code> and <code>npm run dev</code>; the runtime config used is the one from Headless Threads / Intelligence quickstart.</>,
          <>Harness: the chat is prop-controlled (<code>threadId</code> on the configuration provider, mirrored to <code>?thread=</code>) so a reload keeps the id; the drawer therefore gets <code>onThreadSelect</code>/<code>onNewThread</code>, as the Drawer doc prescribes for controlled threads.</>,
        ]}
      />
    </>
  );
}
