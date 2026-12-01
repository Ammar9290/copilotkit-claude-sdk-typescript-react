import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/headless-threads" />

      <Panel title="What it demonstrates">
        <P>
          The doc&apos;s <code>ThreadSidebar</code> built on <code>useThreads</code> — a hand-made list with Rename, Archive,
          Delete and cursor pagination — handing the picked id to <code>&lt;CopilotChat threadId&gt;</code>. Above the chat, a
          readout of the doc&apos;s thread-scoped <code>useAgent({`{ agentId, runtimeAgentId, threadId }`})</code>.
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["My codeword is HERON. Reply only OK.", "(then) Rename on that row", "(then) open this demo in a second tab", "(then) reload, click the row, ask: What is my codeword?"]}
            expect="A row appears after the run; Rename retitles it to “Renamed” in both tabs without a refresh (realtime sync). After reload, clicking the row replays the history and the agent answers HERON. Archive hides the row; Delete removes it."
            fail="Buttons that do nothing / an error strip under the New button mean the thread mutations failed (check /api/copilotkit-threads/info: mode must be “intelligence”)."
          />
        </div>
      </Panel>

      <Callout tone="premium" title="Requires CopilotKit Intelligence">
        Uses this repo&apos;s Intelligence project key; see the Threads Drawer route for the runtime.
      </Callout>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/headless-threads/demo-chat/page.tsx" region="doc" />
        <div className="mt-4">
          <SourceCode file="frontend/src/app/headless-threads/demo-chat/pinned-thread-agent.tsx" />
        </div>
      </Panel>
      <Panel title="Runtime">
        <SourceCode file="frontend/src/components/threads-streams/threads-runtime.ts" region="runtime" />
      </Panel>

      <Discrepancies
        items={[
          <>The doc&apos;s runtime calls <code>verifyAppSession(request)</code>, which no page defines. <code>identifyUser</code> here reads the harness&apos;s demo-identity headers (a fixed single-user identity, which the docs allow for a local demo).</>,
          <>The doc destructures <code>deleteThread</code> but never renders a button for it; one is added here.</>,
          <>The doc has no &ldquo;new conversation&rdquo; control on this page. With a prop-controlled chat, clearing <code>threadId</code> to <code>undefined</code> returns to the id minted at mount, so the harness bumps a React <code>key</code> to remount the chat.</>,
          <><strong>Observed:</strong> after a reload, selecting a just-created thread intermittently draws an empty chat although the replay arrives over the socket (seen with and without the item below). <strong>Observed:</strong> mounting the doc&apos;s thread-scoped <code>{"useAgent({ agentId: `chat-${threadId}`, runtimeAgentId, threadId })"}</code> for the same thread the chat shows makes the chat render <em>empty</em>: the Intelligence socket replays the full history, then the client sends <code>phx_leave</code> twice and nothing is drawn; a follow-up run is sent with only the new message, so the agent has lost context. With it unmounted, selection replays correctly. The demo therefore mounts it only behind a checkbox. Its own list call also goes out as <code>/threads?agentId=chat-&lt;id&gt;</code> (the local id, not the runtime agent).</>,
          <><code>{"useAgent({ agentId, threadId })"}</code> without <code>runtimeAgentId</code> is a type error, as the doc warns — enforced by a <code>@ts-expect-error</code> in <code>pinned-thread-agent.tsx</code>.</>,
          <>Agent id <code>default</code> → <code>threads-agent</code> (harness: one agent on the Intelligence runtime).</>,
        ]}
      />
    </>
  );
}
