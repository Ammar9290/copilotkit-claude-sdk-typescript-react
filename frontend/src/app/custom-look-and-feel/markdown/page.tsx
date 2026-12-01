import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/custom-look-and-feel/markdown" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          The <code>messageView.assistantMessage.markdownRenderer</code> slot,
          three ways. A props object whose Streamdown <code>components</code>{" "}
          map swaps the <code>a</code> and <code>h2</code> elements. A class
          string merged onto the markdown block. A component that replaces the
          renderer and shows the raw markdown in a <code>&lt;pre&gt;</code>. A
          type-only file checks that a custom tag key is rejected at compile
          time.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              'Reply with a "## Links" heading followed by one bullet linking to https://docs.copilotkit.ai, then a line that is exactly: Hi <reference-chip id="42">Doc 42</reference-chip>. Press <kbd>Ctrl</kbd>',
            ]}
            expect="Components tab: an uppercase heading with a pink left rule (.my-heading) and a wavy pink link (.my-link) that still has target=_blank rel=noopener noreferrer. The <reference-chip> is stripped to its text and <kbd> renders as a real element. Class tab: the reply is in leading-7 text-sm. Replace tab: the same reply shows as raw markdown in a <pre>."
            fail="Default Streamdown link/heading styling on the components tab, or a node=&quot;[object Object]&quot; attribute on the link."
          />
        </div>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/custom-look-and-feel/markdown/demo-chat/page.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/markdown/demo-chat/custom-tag-check.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/markdown/demo-chat/markdown-demo.css" },
            { file: "backend/src/agents/chat-custom.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The page sets <code>className=&quot;my-link&quot;</code> /{" "}
            <code>&quot;my-heading&quot;</code> but publishes no CSS for them.
            The harness adds <code>markdown-demo.css</code> so the swap is visible.
          </li>
          <li>
            The page has no demo agent. <code>markdown-rendering</code> is a
            plain agent whose system prompt asks for headings, links and code
            (harness glue).
          </li>
          <li>
            The compile error for a custom tag is confirmed: the{" "}
            <code>@ts-expect-error</code> in <code>custom-tag-check.tsx</code> is
            used, so <code>&quot;reference-chip&quot;</code> is still rejected.
          </li>
          <li>
            Every runtime claim checked in the browser held: no{" "}
            <code>node</code> attribute leaked, the link kept{" "}
            <code>target=&quot;_blank&quot; rel=&quot;noopener noreferrer&quot;</code>,
            the replaced link lost <code>data-streamdown</code>,{" "}
            <code>&lt;reference-chip&gt;</code> was stripped to &quot;Doc 42&quot;,
            and <code>&lt;kbd&gt;</code> survived.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
