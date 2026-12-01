import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/shared-state/streaming" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Per-token state. While Claude is still writing the{" "}
          <code>document</code> argument of its <code>write_document</code>{" "}
          backend tool, the doc&apos;s <code>emitStreamingDocumentState</code>{" "}
          parses the partial JSON. Each time the value grows it emits a{" "}
          <code>STATE_SNAPSHOT</code>, so the document view fills in token by
          token, and the LIVE badge follows <code>agent.isRunning</code>.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Write a short poem about the sea."]}
            expect="The document panel fills in progressively, with the character count rising in many small steps, while the LIVE badge shows. When the run ends the badge goes away and the final text stays."
            fail="The whole poem appears at once at the end: only the final snapshot arrived. Or the poem shows up in the chat instead: the model didn't call write_document."
          />
        </div>
      </Panel>

      <Panel title="Backend">
        <SourceCodeGroup
          files={[
            { file: "backend/src/agents/interactivity/state-streaming-backend.ts" },
            { file: "backend/src/agents/interactivity.ts", region: "streaming" },
          ]}
        />
      </Panel>

      <Panel title="Frontend">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/shared-state/streaming/demo-chat/page.tsx" },
            { file: "frontend/src/app/shared-state/streaming/document-view.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="warn" title="The doc's streaming hook needs raw Anthropic events, which the doc bridge doesn't expose">
            <code>emitStreamingDocumentState</code> takes raw Messages-API
            stream events (<code>content_block_start</code>,{" "}
            <code>content_block_delta</code> / <code>input_json_delta</code>).
            The page says this runs inside &quot;the streamed tool-argument
            handler&quot; of a direct Messages-API loop, and that loop is not
            published. The Claude Agent SDK path (
            <code>runWithClaudeAgentSdk</code> → <code>ClaudeAgentAdapter</code>)
            never hands raw events to user code. The same information does
            arrive as AG-UI <code>TOOL_CALL_START</code> /{" "}
            <code>TOOL_CALL_ARGS</code>, so a 2-case <code>tap</code> converts
            those back into the raw shape and calls the doc function
            unchanged (region <code>streaming</code>). If you fed the Agent
            SDK&apos;s own <code>stream_event</code>s instead, the tool name
            would be <code>mcp__copilotkit__write_document</code> and the doc
            function&apos;s <code>toolName !== &quot;write_document&quot;</code>{" "}
            check would drop every delta.
          </Callout>
          <Callout tone="info" title="Final value">
            The page says to save the final value when the tool finishes. Our{" "}
            <code>executeTool</code> returns <code>state.document</code>, and
            the bridge emits that as the last snapshot after{" "}
            <code>TOOL_CALL_RESULT</code>. The page&apos;s showcase does the
            same.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
