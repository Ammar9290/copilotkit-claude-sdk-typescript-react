import { ReasoningTruth } from "@/components/chat-custom/reasoning-truth";
import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/generative-ui/reasoning" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          The page&apos;s <code>reasoning-custom</code> demo, verbatim: the
          whole reasoning card is replaced by <code>ReasoningBlock</code> through{" "}
          <code>messageView.reasoningMessage</code>. A second tab runs the
          zero-config <code>reasoning-default</code> demo for comparison.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "A bat and a ball cost $1.10 total; the bat costs $1 more than the ball. How much is the ball?",
            ]}
            expect="A lavender block with a “REASONING” pill reads “Thinking…” while streaming, then “Agent reasoning” with the italic thinking text, followed by the answer ($0.05)."
            fail="Answer only, no block: no reasoning events. A block stuck on “…”: reasoning arrived with no text."
          />
        </div>
      </Panel>

      <Panel title="What Claude actually emits">
        <ReasoningTruth />
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/generative-ui/reasoning/demo-chat/page.tsx" },
            { file: "frontend/src/app/generative-ui/reasoning/demo-chat/reasoning-block.tsx" },
            { file: "frontend/src/components/chat-custom/reasoning-suggestions.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The page says reasoning appears automatically &quot;if your model
            emits reasoning tokens&quot;. With Claude the events arrive empty
            unless the thinking display is set to summarized (box above).
          </li>
          <li>
            The page lists an <code>isLatest</code> prop for the slot.{" "}
            <code>ReasoningBlock</code> ignores it and works out its own{" "}
            <code>isLatest</code> from <code>messages</code>.
          </li>
          <li>
            The suggestion hooks are unpublished, as on Reasoning Messages.
            Harness wrappers are used.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
