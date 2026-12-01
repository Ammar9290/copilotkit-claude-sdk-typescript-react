import { ReasoningTruth } from "@/components/chat-custom/reasoning-truth";
import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/custom-look-and-feel/reasoning-messages" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          The demo has four tabs, each with its own nested{" "}
          <code>&lt;CopilotKit&gt;</code>, as the page&apos;s demos use. They
          are: the built-in reasoning card; the <code>header</code> +{" "}
          <code>contentView</code> sub-slots (🧠/💡 header, mono content with a
          caret); a fully custom <code>ReasoningBlock</code> on{" "}
          <code>reasoning-custom</code>; and the render-prop layout that
          rearranges the built-in parts in a yellow box.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "A bat and a ball cost $1.10 total; the bat costs $1 more than the ball. How much is the ball?",
            ]}
            expect="Sub-slots tab (opens by default): the header shows 🧠 “Thinking…” while the model reasons, then 💡 “Thought for N seconds” with Show/Hide. Clicking it toggles the mono content. The other tabs show the same reasoning in their own chrome."
            fail="No header at all means no REASONING_* events. A header with no text in its content means thinking display is omitted (see below)."
          />
        </div>
      </Panel>

      <Panel title="What Claude actually emits">
        <ReasoningTruth />
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/custom-look-and-feel/reasoning-messages/demo-chat/page.tsx" },
            { file: "frontend/src/app/generative-ui/reasoning/demo-chat/reasoning-block.tsx" },
            { file: "frontend/src/components/chat-custom/reasoning-suggestions.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            &quot;No extra configuration&quot; does not hold for Claude. See the
            box above. A thinking-display option is needed for the card to show
            any text.
          </li>
          <li>
            <code>useReasoningDefaultSuggestions</code> /{" "}
            <code>useReasoningCustomSuggestions</code> are called but never
            published. The harness wraps <code>useConfigureSuggestions</code>.
          </li>
          <li>
            The page&apos;s <code>CustomHeader</code> spreads{" "}
            <code>...props</code> onto a <code>&lt;button&gt;</code>. The slot
            passes <code>elapsedSeconds</code> (listed in the page&apos;s own
            prop table), so React warns that it does not recognize the{" "}
            <code>elapsedSeconds</code> prop on a DOM element.
          </li>
          <li>
            Adaptive thinking is Claude&apos;s choice. Some turns (e.g. a
            second question in the same thread) come back with no thinking
            block, and then no card renders at all.
          </li>
          <li>
            The page&apos;s intro names <code>gpt-6-luna</code>. This framework
            runs Claude.
          </li>
          <li>
            The demo wrappers use <code>h-screen</code>. The harness uses{" "}
            <code>h-full</code> because the demo sits under the DemoFrame bar.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
