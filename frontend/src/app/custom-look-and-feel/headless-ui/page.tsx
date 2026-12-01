import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/custom-look-and-feel/headless-ui" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          Two chats with no <code>&lt;CopilotChat&gt;</code> and no slots. On
          the left is the page&apos;s minimal example: <code>useAgent</code> +{" "}
          <code>useCopilotKit().runAgent</code>, which only shows text. On the
          right is the complete example: the page&apos;s <code>MessageList</code>{" "}
          rebuilds what <code>CopilotChatMessageView</code> does with{" "}
          <code>useRenderToolCall</code> and <code>useRenderActivityMessage</code>,
          drawn inside the page&apos;s own <code>AssistantBubble</code> /{" "}
          <code>UserBubble</code> chrome.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Say hello in three words. (left)", "What's the weather in Tokyo? (right)"]}
            expect="Left: avatar bubbles with the reply text. Right: a sky-blue “☀ Weather · Tokyo” card renders inside the assistant bubble, moves to status: complete with the tool result JSON, and a one-sentence summary follows."
            fail="A card stuck on inProgress/executing means the tool result never reached renderToolCall. No card at all means the tool registration was not resolved."
          />
        </div>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/custom-look-and-feel/headless-ui/demo-chat/chats.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/headless-ui/demo-chat/message-list.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/headless-ui/demo-chat/message-assistant.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/headless-ui/demo-chat/ui-shims.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/headless-ui/demo-chat/page.tsx" },
            { file: "backend/src/agents/chat-custom.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            Things the page uses but never publishes: <code>createMessageId</code>,{" "}
            <code>visible</code>, <code>Avatar</code>/<code>AvatarFallback</code>,{" "}
            <code>cn</code>, <code>AttachmentChip</code>, <code>ActivityWrapper</code>,
            the <code>MultimodalPart</code>/<code>Attachment</code>/<code>ToolResult</code>{" "}
            types, and the weather tool it tells you to test with. All are
            harness stand-ins in <code>ui-shims.tsx</code> and <code>chats.tsx</code>.
            The weather tool is a <code>useFrontendTool</code> with a{" "}
            <code>render</code>.
          </li>
          <li>
            <code>message-assistant.tsx</code> imports <code>react-markdown</code>,
            but the page never tells you to install it. Without a direct install
            it resolves to <code>@copilotkit/react-core</code>&apos;s transitive{" "}
            <code>react-markdown@8.0.7</code>. Under React 19 that fails tsc
            (TS2322/TS2339, plus a missing global <code>JSX</code> namespace).
            This harness installs <code>react-markdown@10</code>, and with that
            the verbatim code compiles cleanly.
          </li>
          <li>
            In <code>splitContent</code>, <code>part.source</code> (ag-ui 1.0.2{" "}
            <code>PartSource</code>, which includes a <code>file</code> source)
            does not fit <code>Attachment.source</code> (TS2322). Kept verbatim.
          </li>
          <li>
            Nothing in this harness emits A2UI or MCP-Apps activity messages to
            this agent, so the activity branch of <code>MessageList</code> is
            wired but not exercised here.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
