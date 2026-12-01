import { RouteHeader } from "@/components/route-header";
import { Callout, KeyValue, Panel } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/deploy/langsmith" />
      <Callout tone="warn" title="The page has no content for this framework">
        The live page&apos;s entire body is a single include —{" "}
        <code>&lt;Content partial=&quot;integrations/langsmith/index.mdx&quot; /&gt;</code> — under a title that
        targets LangGraph and Google ADK agents. Nothing on it applies to a Claude Agent SDK (TypeScript) agent, and
        there is no code sample to implement.
      </Callout>
      <Panel title="What was fetched (2026-11-20)">
        <KeyValue
          rows={[
            ["Title", "LangSmith Platform"],
            ["Description", "Deploy your LangGraph or Google ADK agent to the LangSmith Platform and connect it to CopilotKit."],
            ["Body", <code key="b">{'<Content partial="integrations/langsmith/index.mdx" />'}</code>],
            ["Lines", "5 (title, description, the include)"],
            ["Testable here", "No — LangSmith deploys LangGraph/ADK graphs; this repo's agent is the Claude Agent SDK."],
          ]}
        />
      </Panel>
      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The page is listed in the Claude Agent SDK (TypeScript) sidebar but is a LangGraph / Google ADK deployment
            guide; for this framework it is effectively a stub (unresolved partial in the raw MDX).
          </li>
          <li>Recorded as <b>reference</b>: nothing to build or run.</li>
        </ul>
      </Panel>
    </>
  );
}
