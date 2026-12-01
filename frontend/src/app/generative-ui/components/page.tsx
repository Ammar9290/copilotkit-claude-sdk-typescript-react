import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/components" />

      <Panel
        title="What it demonstrates"
        actions={
          <Link href="/generative-ui/components/demo-chat" className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open the demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The provider gets the 69-component standard catalog via{" "}
          <code>generativeUI=&#123;&#123; ui: standardUI &#125;&#125;</code>. Because the provider
          now sends a catalog, the runtime hands the run a <code>render_ui</code> tool plus a guide
          describing the components, and the agent draws real React components (tables, charts,
          cards) in its reply. The demo has two sections: the page&apos;s own TanStack{" "}
          <code>BuiltInAgent</code> (OpenAI) exactly as published, and this repo&apos;s Claude Agent
          SDK agent behind an unchanged runtime (&quot;already running CopilotKit? do step 3
          only&quot;).
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "Compare the Starter, Team, and Enterprise plans in a table",
              "add a column for support",
            ]}
            expect="A table component (not a markdown table) streams into the reply, wrapped in a [data-generative-ui-root] surface. The follow-up updates that same surface in place with a Support column. Use the 'Step 3 only — Claude Agent SDK agent' section: the doc's TanStack section is broken as published (no reply; server logs 'chat() needs a threadId')."
            fail="A plain-text or markdown table means render_ui was never offered/called (check Inspector → Generative UI → Prompt). An error line inside the surface means operations were rejected (Inspector → Surfaces)."
          />
        </div>
      </Panel>

      <Panel title="Frontend — step 3, React tab">
        <SourceCode file="frontend/src/app/generative-ui/components/demo-chat/page.tsx" region="doc" />
      </Panel>

      <Panel title="Runtime — step 2, React tab">
        <SourceCode file="frontend/src/app/api/copilotkit-components/[[...slug]]/route.ts" />
      </Panel>

      <Panel title="Claude agent (step 3 only)">
        <SourceCodeGroup files={[{ file: "backend/src/agents/genui-declarative.ts" }]} />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            <strong>The published runtime does not run.</strong> With the installed{" "}
            <code>@tanstack/ai</code>, <code>chat(&#123;…&#125;)</code> in the doc&apos;s factory fails
            type-checking (<code>Property &apos;threadId&apos; is missing</code>, TS2345) and every
            run of the <code>default</code> agent dies server-side with{" "}
            <code>Agent execution failed: Error: chat() needs a threadId. Pass a non-empty string…</code>.
            Kept verbatim behind <code>@ts-expect-error</code>; the TanStack section of the demo
            therefore never answers.
          </li>
          <li>
            The doc wraps the whole layout in the provider; here it is nested in the demo route
            only (generativeUI is per provider), with <code>runtimeUrl</code>{" "}
            <code>/api/copilotkit-components</code> instead of <code>/api/copilotkit</code>.
          </li>
          <li>
            The doc runtime has only <code>default</code>; this one also registers{" "}
            <code>gen-ui-components</code> (Claude agent) for the step-3-only path. No{" "}
            <code>generativeUI</code> runtime option is set — the page says none is needed.
          </li>
          <li>
            The page links seven sub-pages (Surfaces, Catalogs, Standard catalog, State and actions,
            Theming, Markdown mode, Adopt from A2UI). They still resolve on the live site but are no
            longer in the sidebar; this route covers only what this page itself publishes.
          </li>
          <li>Angular, React Native and Vue tabs are out of scope for a React harness.</li>
        </ul>
        <div className="mt-4">
          <Callout tone="info" title="Inspector">
            <p>
              The nested provider owns the Inspector on the demo. Inspect → Generative UI shows the
              catalog, surfaces and the prompt text <code>render_ui</code> adds.
            </p>
          </Callout>
        </div>
      </Panel>
    </>
  );
}
