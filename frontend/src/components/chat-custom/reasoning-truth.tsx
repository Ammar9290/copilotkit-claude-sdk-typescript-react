import { SourceCode } from "@/components/source-code";
import { Callout } from "@/components/ui";

/**
 * Shared by both reasoning notes pages: what this framework actually emits,
 * measured with curl against the agent server (see README §9).
 */
export function ReasoningTruth() {
  return (
    <div className="space-y-3">
      <Callout tone="warn" title="Zero-config reasoning gives an empty card on this stack">
        <p>
          Neither reasoning page configures anything for this framework. With
          no options, Claude Agent SDK 0.2.141 runs <code>claude-opus-4-8</code>{" "}
          with adaptive thinking, and <code>@ag-ui/claude-agent-sdk@0.0.6</code>{" "}
          does emit <code>REASONING_START</code>, <code>REASONING_MESSAGE_START</code>,{" "}
          <code>REASONING_MESSAGE_END</code>, <code>REASONING_END</code> and{" "}
          <code>REASONING_ENCRYPTED_VALUE</code>. It emits{" "}
          <strong>no</strong> <code>REASONING_MESSAGE_CONTENT</code>, because the
          model&apos;s default thinking display is &quot;omitted&quot;. So the card
          mounts with nothing in it.
        </p>
        <p className="mt-2">
          The agents here pass the Agent SDK&apos;s own{" "}
          <code>thinking: {"{ type: \"adaptive\", display: \"summarized\" }"}</code>{" "}
          through <code>adapterOptions</code>. The adapter spreads it into the
          SDK options, and then about 10 content deltas stream per turn. No doc
          page mentions that option. The only hint on the page is an OpenAI-only
          one (<code>reasoning.summary</code>).
        </p>
      </Callout>
      <SourceCode file="backend/src/agents/chat-custom.ts" region="reasoning" />
    </div>
  );
}
