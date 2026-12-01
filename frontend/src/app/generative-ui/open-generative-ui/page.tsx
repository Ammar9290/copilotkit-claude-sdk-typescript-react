import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/open-generative-ui" />

      <Panel
        title="What it demonstrates"
        actions={
          <Link href="/generative-ui/open-generative-ui/demo-chat" className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          With <code>openGenerativeUI</code> on its own runtime, the agent is handed a{" "}
          <code>generateSandboxedUi</code> frontend tool and writes complete HTML/CSS/JS; the middleware turns the
          streaming tool arguments into <code>open-generative-ui</code> activity events and the provider&apos;s built-in
          renderer builds the UI live in a sandboxed iframe. The second tab adds host-side sandbox functions the
          generated UI can call through <code>Websandbox.connection.remote.&lt;name&gt;()</code>; calls show up in a
          host log.
        </p>
        <div className="mt-4 space-y-4">
          <TryIt
            prompts={["Build me a simple greeting card"]}
            expect="Minimal tab: placeholder messages, then a sandboxed iframe in the chat whose greeting card fills in as the HTML streams."
            fail="Prose only (generateSandboxedUi never offered/called), or raw tool JSON with no iframe (middleware not applied)."
          />
          <TryIt
            prompts={["Build a small calculator UI. When I press =, compute the result with the evaluateExpression host function and show it."]}
            expect="Sandbox-functions tab: a calculator iframe; pressing = adds an evaluateExpression entry to the host log with the computed value."
            fail="The calculator renders but the host log stays empty (sandbox function bridge not wired)."
          />
        </div>
      </Panel>

      <Panel title="Runtime route">
        <SourceCode file="frontend/src/app/api/copilotkit-ogui/[[...slug]]/route.ts" />
      </Panel>

      <Panel title="The demo">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/generative-ui/open-generative-ui/demo-chat/page.tsx" },
            { file: "frontend/src/app/generative-ui/open-generative-ui/sandbox-functions.ts" },
          ]}
        />
      </Panel>

      <Panel title="Backend agents">
        <p className="mb-3 text-sm text-slate-700 dark:text-slate-300">
          Two plain <code>ClaudeAgentAdapter</code>s (<code>open-gen-ui</code>, <code>open-gen-ui-advanced</code>). The
          doc&apos;s warning — the agent must pass the run&apos;s frontend tools to its model — is satisfied by the adapter,
          which registers <code>input.tools</code> on its own <code>ag_ui</code> MCP server.
        </p>
        <SourceCode file="backend/src/agents/genui-controlled-open.ts" />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The advanced demo&apos;s <code>page.tsx</code> block is malformed on the doc: the JSX is never closed (no{" "}
            <code>);</code> / <code>&#125;</code>) and the full <code>sandbox-functions.ts</code> (with{" "}
            <code>evaluateExpression</code>) is fused into the same code block. Split back into two files here.
          </li>
          <li>
            <code>VISUALIZATION_DESIGN_SKILL</code>, <code>Chat</code>, <code>./suggestions</code> (
            <code>openGenUiSuggestions</code>) and the runtime&apos;s <code>agents</code> are referenced but never
            published.
          </li>
          <li>
            The runtime snippet is a fragment (<code>runtime: new CopilotRuntime(&#123;…&#125;),</code> inside an unshown
            object); used as a plain const.
          </li>
          <li>
            Observed: the generated calculator called <code>Websandbox.connection.remote.evaluateExpression(&quot;76&quot;)</code>{" "}
            with a bare string instead of <code>&#123; expression &#125;</code>. The bridge delivered the call to the host (it
            appears in the host log), but the doc&apos;s handler destructures <code>&#123; expression &#125;</code> and returned{" "}
            <code>Unsupported characters in expression.</code>, which the UI showed as <code>[object Object]</code>. The doc
            notes CopilotKit does not validate sandbox-function arguments; the advertised Zod schema did not stop the
            model writing the wrong call shape.
          </li>
          <li>
            The doc&apos;s sandbox handlers only <code>console.log</code>; the demo wraps them (harness) so calls appear in a
            visible host log too.
          </li>
        </ul>
      </Panel>
    </>
  );
}
