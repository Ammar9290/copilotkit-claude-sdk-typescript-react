import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/bring-your-own-thread-system" />

      <Panel title="What it demonstrates">
        <P>
          Keeping your own thread ids: a mock &ldquo;native&rdquo; store mints conversation ids, and the doc&apos;s{" "}
          <code>SupportConversation</code> passes that id straight to <code>&lt;CopilotChat threadId&gt;</code>. The side panel
          checks Intelligence for a record with the same id, so you can watch the doc&apos;s recording rules: opening a chat
          creates nothing; the first run creates the record; later runs append to it.
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["(press Create native conversation)", "My order number is 88123. Reply OK.", "(reload, select the same native row) What is my order number?"]}
            expect="Before sending, the panel says “no record yet”. After the reply it flips to “recorded as My order number is 88123…”. After reload the native row reopens the same thread, history replays, and the agent answers 88123. Renaming in Intelligence never changes the native title."
            fail="A record appearing before any message (recording on open), or a second record / empty history on reopen (id re-minted)."
          />
        </div>
      </Panel>

      <Callout tone="info" title="What is mocked">
        The doc&apos;s example is a LangGraph checkpointer. This framework has no native store the docs name, so the
        &ldquo;existing thread system&rdquo; is a localStorage list of ids. Dashboard step 4 (find the thread in the Intelligence
        dashboard) is replaced by the in-page record check over <code>useThreads</code>.
      </Callout>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/intelligence/bring-your-own-thread-system/demo-chat/page.tsx" />
      </Panel>

      <Discrepancies
        items={[
          <>The doc&apos;s example is LangGraph-only (<code>agentId=&quot;support&quot;</code>, LangGraph UUID rules, link to <code>/langgraph-python/threads-import</code>) even on the Claude Agent SDK (TypeScript) doc tree.</>,
          <>The doc&apos;s fixed UUID <code>550e8400-…</code> is replaced by ids from the mock native store, so this demo never collides with another route using the doc&apos;s literal id in the same Intelligence project.</>,
        ]}
      />
    </>
  );
}
