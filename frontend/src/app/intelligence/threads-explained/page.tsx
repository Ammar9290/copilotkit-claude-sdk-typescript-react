import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { CodeBlock, Panel, TryIt } from "@/components/ui";

const NAMING = `const runtime = new CopilotRuntime({
  agents,
  intelligence,
  identifyUser: async (request) => resolveUser(request),
  generateThreadNames: { model: "openai/gpt-5-mini" },
});`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/threads-explained" />

      <Panel title="What it demonstrates">
        <P>
          The concepts on this page, made observable on the live thread list: default auto-naming (first user message cut to 8
          words), archive as a soft delete that <code>includeArchived</code> reveals and <code>unarchiveThread</code> undoes,
          delete as permanent, and the promise each mutation returns (resolves once the server accepts).
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["Please give me three short tips for writing better unit tests today", "(then) archive → unarchive → delete that row"]}
            expect="The new row is named with the first 8 words of the message. Archive greys the row and marks it archived (still listed because includeArchived is on; untick to hide it). Unarchive restores it. Delete removes it for good. The status line shows “resolved (server accepted)” after each."
            fail="A row that keeps “(naming…)”, or a status line showing “rejected — …”."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/intelligence/threads-explained/demo-chat/page.tsx" />
      </Panel>
      <Panel title="Summary-title naming (not enabled)">
        <P>
          The doc&apos;s model-named threads need an <code>openai/…</code> model on the runtime; this repo keeps the default
          (first-message) naming so the Intelligence runtime stays exactly the docs&apos; base config.
        </P>
        <div className="mt-3">
          <CodeBlock code={NAMING} language="ts" filename="from the doc page" />
        </div>
      </Panel>

      <Discrepancies
        items={[
          <>The 409 &ldquo;thread locked&rdquo; behaviour is exercised from the server on /intelligence/server-side-runs (two runs on one thread), not from the browser.</>,
          <>WebSocket disconnection / background execution are described but not something a page can trigger deterministically; not tested.</>,
          <><code>resolveUser</code> in the naming sample is undefined (same gap as <code>verifyAppSession</code>).</>,
        ]}
      />
    </>
  );
}
