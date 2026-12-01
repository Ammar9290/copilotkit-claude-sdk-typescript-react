import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, CodeBlock, Panel, TryIt } from "@/components/ui";

const V1_HELPER = `import { CopilotKitCSSProperties } from "@copilotkit/react-ui";

<div style={{ "--copilot-kit-primary-color": "#222222" } as CopilotKitCSSProperties}>
  <CopilotSidebar />
</div>`;

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/custom-look-and-feel/css" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          Restyling the v2 chat with stylesheet rules only. The demo imports a
          sibling <code>theme.css</code> that re-points the shadcn tokens on{" "}
          <code>[data-copilotkit]</code>, restyles the user bubble through{" "}
          <code>.copilotKitUserMessage</code>, swaps fonts on{" "}
          <code>.copilotKitMessages</code> / <code>.copilotKitInput</code>, and
          sets copy with <code>labels</code>. Everything is scoped under{" "}
          <code>.chat-css-demo-scope</code>.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Hello there"]}
            expect="Parchment background, square corners (--radius: 0), the placeholder reads “Ask me anything!”, and your message sits in a mono paper card with a copper “→” and a copper left rule."
            fail="Rounded white/slate default chrome means the tokens did not reach [data-copilotkit] or theme.css was not bundled."
          />
        </div>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/custom-look-and-feel/css/demo-chat/page.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/css/demo-chat/theme.css" },
            { file: "backend/src/agents/chat-custom.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The token block reads <code>--halcyon-*</code> variables that the
            current page never defines. The harness defines them (values from an
            earlier revision of the same page) — marked HARNESS in theme.css.
          </li>
          <li>
            The <code>--copilot-kit-*</code> table, <code>CopilotKitCSSProperties</code>,
            the <code>icons</code> prop and <code>.copilotKitMarkdown</code> /{" "}
            <code>.copilotKitCodeBlock</code> are v1-only (<code>@copilotkit/react-ui</code>,
            not installed). Shown for reference, not wired in.
          </li>
          <li>
            The user-bubble rule hooks on <code>[class*=&quot;bg-muted&quot;]</code> —
            a Tailwind class substring, not a stable API. It matches in 1.89.
          </li>
          <li>
            Checked in the browser: <code>--radius: 0px</code> squares the
            user bubble, but the composer stays a pill. Its rounding is not
            driven by <code>--radius</code>.
          </li>
        </ul>
        <div className="mt-4">
          <CodeBlock code={V1_HELPER} filename="v1 only — not used here" language="tsx" />
        </div>
      </Panel>

      <Panel title="Runtime">
        <Callout tone="info">Served by the shared runtime; agent id <code>chat-customization-css</code>.</Callout>
        <div className="mt-3">
          <SourceCode file="frontend/src/app/api/copilotkit/[[...slug]]/route.ts" />
        </div>
      </Panel>
    </div>
  );
}
