import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/shared-state" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A two-way state channel. The UI writes <code>preferences</code> into
          agent state with <code>agent.setState</code>. The agent writes{" "}
          <code>notes</code> back with a backend tool, <code>set_notes</code>,
          which runs through the doc&apos;s Claude Agent SDK bridge (
          <code>runWithClaudeAgentSdk</code>). The bridge sends a{" "}
          <code>STATE_SNAPSHOT</code> after the tool result, and{" "}
          <code>useAgent(&#123; updates: [OnStateChanged] &#125;)</code>{" "}
          re-renders the notes card. The system prompt is rebuilt from the
          incoming preferences on every run.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "(type a name in the Preferences card first) Remember that I love hiking.",
              "What is my name?",
              "(click “Switch language & run” bottom-left)",
            ]}
            expect="1: a numbered note such as “Loves hiking” appears in the Agent Scratch pad without a page refresh. 2: the agent answers with the name you typed, which it only knows from shared state. 3: a hint message is added, a run starts without you typing, and the agent replies in the new language."
            fail="The agent says it remembered something but the scratch pad stays empty: the STATE_SNAPSHOT never arrived (check the AG-UI events in the Inspector). Or the agent doesn't know your name: the preferences never reached the prompt."
          />
        </div>
      </Panel>

      <Panel title="Backend — doc code">
        <SourceCodeGroup
          files={[
            { file: "backend/src/agents/interactivity/shared-state-read-write-prompt.ts" },
            { file: "backend/src/agents/interactivity.ts", region: "shared-state" },
            { file: "backend/src/claude-agent-sdk-adapter.ts", region: "run" },
            { file: "backend/src/claude-agent-sdk-adapter.ts", region: "tool-server" },
          ]}
        />
      </Panel>

      <Panel title="Frontend">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/shared-state/demo-chat/page.tsx" },
            { file: "frontend/src/app/shared-state/notes-card.tsx" },
            { file: "frontend/src/app/shared-state/preferences-card.tsx" },
            { file: "frontend/src/app/shared-state/demo-layout.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="success" title="The mcp__ prefix bug is gone">
            The old harness saw backend tools arrive at the frontend as{" "}
            <code>mcp__&lt;server&gt;__&lt;name&gt;</code>, which broke name
            matching. With <code>@ag-ui/claude-agent-sdk@0.0.6</code> the
            adapter strips the prefix (<code>stripMcpPrefix</code>), so{" "}
            <code>TOOL_CALL_START.toolCallName</code> is plain{" "}
            <code>set_notes</code>. We checked this with curl against{" "}
            <code>POST /shared-state-read-write</code>.
          </Callout>
          <Callout tone="warn" title="Code the page uses but never defines">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <code>runAgenticLoop(req, res, config)</code> and{" "}
                <code>executeBackendTool(...)</code>. The page shows only the{" "}
                <code>set_notes</code> branch. Minimal versions are in{" "}
                <code>agents/interactivity.ts</code> (region{" "}
                <code>shared-state</code>). They call the doc bridge
                unchanged.
              </li>
              <li>
                <code>Emit</code>, <code>ExecuteTool</code>,{" "}
                <code>zodShapeFromJsonSchema</code>,{" "}
                <code>normalizeClaudeAgentSdkModel</code>. These are
                shared-harness gaps, filled in <code>backend/src/doc-gaps.ts</code>.
              </li>
              <li>
                <code>shouldUseClaudeAgentSdk</code> calls{" "}
                <code>hasHeader</code> and <code>hasStructuredUserContent</code>.
                Neither is defined, and the &quot;direct Anthropic Messages API
                fallback&quot; it routes to is not published. This harness
                always takes the SDK path, which is what the page&apos;s demo
                requests do.
              </li>
              <li>
                The page shows <code>NotesCard</code> with shadcn{" "}
                <code>Card</code>/<code>Button</code> imports and no props type.
                The card files and the rest of the demo are copied unchanged
                from the showcase (the page&apos;s Code tab).
              </li>
            </ul>
          </Callout>
          <Callout tone="warn" title="Stale comment in the doc snippet">
            The <code>handlePreferencesChange</code> comment credits{" "}
            <code>PreferencesInjectorMiddleware</code>. That middleware
            doesn&apos;t exist for this framework. The preferences reach the
            model because the route rebuilds the system prompt each run (
            <code>buildSharedStateReadWriteSystemPrompt</code>).
          </Callout>
          <Callout tone="warn" title="The doc bridge forgets earlier turns">
            <code>runWithClaudeAgentSdk</code> creates a new{" "}
            <code>ClaudeAgentAdapter</code> on every request. The adapter
            sends only the latest user message as its prompt and resumes
            earlier turns from a per-instance session map. A fresh instance
            has no session, so each turn on this route starts with no chat
            history. Only shared state (notes and preferences) carries
            context from one turn to the next.
          </Callout>
          <Callout tone="info" title="The doc's setState + runAgent snippet">
            The snippet calls <code>agent.setState(&#123; language &#125;)</code>,
            which replaces the whole state object. In this demo the language
            lives under <code>preferences</code>, so the harness button
            merges it into that object instead. The{" "}
            <code>addMessage</code> and <code>copilotkit.runAgent(&#123; agent &#125;)</code>{" "}
            calls are verbatim.
          </Callout>
        </div>
      </Panel>

      <Panel title="Adapter detail worth knowing">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          Whenever <code>input.state</code> is non-empty, the adapter appends
          the full state JSON to the system prompt. It also registers its own{" "}
          <code>ag_ui_update_state</code> tool next to <code>set_notes</code>,
          so the model has two ways to write state. The doc doesn&apos;t
          mention this.
        </p>
        <SourceCode file="backend/src/claude-agent-sdk-adapter.ts" region="create-adapter" />
      </Panel>
    </>
  );
}
