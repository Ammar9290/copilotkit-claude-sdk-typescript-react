import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel, TryIt } from "@/components/ui";
import { SourceCodeGroup } from "@/components/source-code";

const DOC_BACKEND = `      if (input.context && input.context.length > 0) {
        const contextStr = input.context
          .map((c: any) => \`\${c.description}: \${c.value}\`)
          .join("\\n");
        systemPrompt += \`\\n\\nContext:\\n\${contextStr}\`;
      }`;

const ADAPTER = `// node_modules/@ag-ui/claude-agent-sdk/dist/index.js (0.0.6) — buildStateContextAddendum
if (input.context && input.context.length > 0) {
  parts.push("## Context from the application");
  for (const ctx of input.context) {
    parts.push(\`- \${ctx.description}: \${ctx.value}\`);
  }
}`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/shared-state/agent-readonly" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A one-way UI → agent channel. Three <code>useAgentContext</code>{" "}
          calls publish the user name, timezone and recent activity. They
          travel in <code>RunAgentInput.context</code> on every run and end up
          in Claude&apos;s system prompt. The agent can read them but has no
          way to write them back.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["What is my name?", "(change the name field) What is my name now?", "What is my timezone and what did I do recently?"]}
            expect="1: “Atai”. 2: the new name you typed, with no reload. 3: America/Los_Angeles plus the activities that are ticked."
            fail="The agent says it doesn't know your name: the context entries never reached the prompt."
          />
        </div>
      </Panel>

      <Panel title="Frontend — doc code">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/shared-state/agent-readonly/demo-chat/page.tsx" },
            { file: "frontend/src/app/shared-state/agent-readonly/demo-layout.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Backend">
        <SourceCodeGroup files={[{ file: "backend/src/agents/interactivity.ts" }]} note="Agent `readonly-state-agent-context` is the plain Quickstart shape." />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="info" title="The doc's backend step is already built into the adapter">
            <p>
              The page&apos;s only backend snippet appends{" "}
              <code>input.context</code> to <code>systemPrompt</code>. It comes
              from a hand-rolled Messages-API server, where{" "}
              <code>systemPrompt</code> is a mutable local:
            </p>
            <div className="mt-2">
              <CodeBlock code={DOC_BACKEND} filename="doc: agent_server.ts" language="ts" />
            </div>
            <p className="mt-2">
              With the Quickstart&apos;s <code>ClaudeAgentAdapter</code> there
              is no such local, and you don&apos;t need one: the adapter
              already does this itself.
            </p>
            <div className="mt-2">
              <CodeBlock code={ADAPTER} language="js" />
            </div>
            <p className="mt-2">
              Adding the doc snippet on top would put every entry in the
              prompt twice. This agent therefore uses the plain shape.
            </p>
          </Callout>
          <Callout tone="info" title="JSON-string values">
            The <code>recentActivity</code> array arrives as JSON text, as
            the page warns. Claude reads that text fine without a parse step.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
