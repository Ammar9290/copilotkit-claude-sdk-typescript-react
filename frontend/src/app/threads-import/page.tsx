import { RouteHeader } from "@/components/route-header";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Callout, KeyValue, Panel } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/threads-import" />

      <Panel title="What this page covers">
        <P>
          Adding AG-UI Streams to conversations that already live in another framework&apos;s store. Live delivery needs only the
          Intelligence connection (exercised on every Threads route here). Importing <em>earlier</em> history is a one-time CLI
          step that exists only for four sources.
        </P>
        <div className="mt-4">
          <KeyValue
            rows={[
              ["Google ADK", "database / Vertex session service"],
              ["LangGraph", "LangGraph Server / LangSmith, or FastAPI with durable persistence"],
              ["Mastra", "LibSQL database or Mastra server"],
              ["AWS Strands", "local session files or S3 (Python also AgentCore Memory)"],
              ["Claude Agent SDK (TS)", "— not a supported source"],
            ]}
          />
        </div>
      </Panel>

      <Callout tone="premium" title="Not testable for this framework">
        There is no import guide or importer for Claude Agent SDK conversations, and the importer itself runs against a
        source store this repo does not have. The &ldquo;keep your existing ids&rdquo; half of the page is live on{" "}
        <a className="underline" href="/intelligence/bring-your-own-thread-system">Bring your own thread system</a>.
      </Callout>

      <Discrepancies
        items={[
          <>The page is published under <code>/claude-sdk-typescript/</code> but lists no Claude Agent SDK source and links only to other frameworks&apos; import guides.</>,
          <>Deployment notes mention <code>--api-url</code> / <code>--api-key</code> flags for an importer command the page never names.</>,
        ]}
      />
    </>
  );
}
