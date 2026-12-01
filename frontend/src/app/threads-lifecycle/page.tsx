import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/threads-lifecycle" />

      <Panel title="What it demonstrates">
        <P>
          The thread id&apos;s life: minted on mount, run, hydrated, switched. The doc&apos;s <code>ThreadControls</code> drive a
          chat with no <code>threadId</code> prop via <code>setActiveThreadId(id, {`{ explicit }`})</code> and{" "}
          <code>startNewThread()</code>; a readout shows the configuration&apos;s id, its explicit flag, and{" "}
          <code>agent.messages.length</code> (manual hydration). &ldquo;Mint via my API&rdquo; is the doc&apos;s recommended
          up-front mint; the input at the bottom is the doc&apos;s headless submit-time mint.
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["Remember: my pet is a tortoise. Reply OK.", "(New chat, then pick that thread) Open conversation", "(same thread) Set id, explicit: false", "(bottom input) Hello from a headless input"]}
            expect="New chat changes config.threadId and sets explicit=false; Open conversation sets explicit=true and replays the tortoise messages (message count > 0); explicit:false shows the welcome screen for the same id. The headless input creates a new thread id on agent.threadId and runs it."
            fail="Open conversation leaving the chat empty (no replay), or the setters logging “prop-controlled” warnings."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/threads-lifecycle/demo-chat/page.tsx" region="doc" />
      </Panel>
      <Panel title="Scoping threads to the signed-in user (runtime)">
        <SourceCode file="frontend/src/components/threads-streams/threads-runtime.ts" region="runtime" />
      </Panel>

      <Discrepancies
        items={[
          <><strong>Observed:</strong> <code>{"setActiveThreadId(id, { explicit: false })"}</code> on a thread whose history is already on screen flips <code>hasExplicitThreadId</code> to <code>false</code> but the chat keeps showing that history — no welcome screen, contrary to the doc&apos;s description.</>,
          <><strong>Observed:</strong> the submit-time sample (<code>agent.threadId = id</code> then add + run) does not stick while a <code>&lt;CopilotChat&gt;</code> is mounted on the same agent: after the run <code>agent.threadId</code> equals the configuration&apos;s id again, and Intelligence recorded the message under the configuration&apos;s thread, not the freshly minted id.</>,
          <><code>myApi.createThread()</code> and <code>existingId</code> are undefined in the doc; a mock that returns a UUID and a picker over <code>useThreads</code> fill them in.</>,
          <>The submit-time sample ends at &ldquo;then trigger the run with your send logic&rdquo;; the harness uses <code>copilotkit.runAgent({`{ agent }`})</code> from <code>useCopilotKit()</code>.</>,
          <><code>verifyAppSession</code> in the identifyUser sample is undefined; the harness uses a fixed demo identity from request headers.</>,
          <>The page&apos;s v1 section and the CrewAI / LangGraph checkpointer notes have nothing to run on this framework.</>,
        ]}
      />
    </>
  );
}
