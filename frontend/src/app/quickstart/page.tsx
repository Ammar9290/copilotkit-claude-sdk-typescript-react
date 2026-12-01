import Link from "next/link";

import { BackendHealth } from "@/components/backend-health";
import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Callout, CodeBlock, KeyValue, Panel, TryIt } from "@/components/ui";

/** Dynamic: the connection panel probes the agent and runtime on every load. */
export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/quickstart" />

      <Panel
        title="What it demonstrates"
        description="The smallest end-to-end loop: a Claude Agent SDK process speaking AG-UI, a Copilot Runtime route in front of it, and a prebuilt sidebar in React."
      >
        <TryIt
          prompts={["Tell me in one sentence what this app can do."]}
          expect={
            <>
              Open the demo; the <code>CopilotSidebar</code> is already open on the right (its{" "}
              <code>defaultOpen</code> defaults to <code>true</code>). Send the prompt — a one-sentence Claude reply streams in token by
              token. That reply came from <code>POST http://localhost:8000/</code>, the doc&apos;s own
              server.
            </>
          }
          fail={
            <>
              No launcher (provider/styles missing), the message hangs with no reply (runtime cannot
              reach <code>AGENT_URL</code> — check the connection panel below), or an authentication
              error bubble (<code>ANTHROPIC_API_KEY</code> not visible to the backend process).
            </>
          }
        />
      </Panel>

      <Panel title="Connection" description="Live probes run server-side on each page load.">
        <BackendHealth />
      </Panel>

      <Panel
        title="Path 1 · Start from scratch (CLI starter)"
        description="Not reproduced in this repo — the harness IS the 'existing agent' path. The CLI was run in a scratch directory to check what the doc says it generates."
      >
        <CodeBlock code="npx copilotkit@latest init --framework claude-sdk-typescript" language="bash" />
        <div className="mt-4">
          <KeyValue
            rows={[
              [
                "Sign-in",
                "init connects to a CopilotKit workspace before scaffolding (Ops/Clerk sign-in, then a hosted Intelligence project is picked or created). The doc's command alone does not mention this; a non-interactive run also needs --name/--dir and --project/--create.",
              ],
              [
                "Files the doc lists",
                <>
                  All four exist: <code>agent/src/server.ts</code>, <code>agent/src/agent.ts</code>,{" "}
                  <code>src/app/api/copilotkit/[[...slug]]/route.ts</code>, <code>src/app/page.tsx</code>.
                </>,
              ],
              [
                "agent/src/server.ts",
                "A plain node:http server (not Express like the 'existing agent' path) with POST / and GET /health on :8000.",
              ],
              [
                "route.ts",
                "Registers `default` as an HttpAgent (built in src/agent.ts), but via createCopilotEndpoint + hono/vercel, with Intelligence when CPK_INTELLIGENCE_API_KEY is set (else InMemoryAgentRunner), plus openGenerativeUI, a2ui and an Excalidraw MCP app — much more than the doc describes.",
              ],
              [
                "Pinned versions",
                "@copilotkit/* 1.79.0, @ag-ui/client 1.0.2 (+ npm overrides pinning @ag-ui/* to 1.0.2); agent: @ag-ui/claude-agent-sdk 0.0.3, @anthropic-ai/claude-agent-sdk 0.2.141, @ag-ui/core + encoder 0.0.59.",
              ],
              [
                ".env.example",
                "ANTHROPIC_API_KEY, COPILOTKIT_AGENT_MODEL, AGENT_URL as the doc says; also commented Intelligence/license keys.",
              ],
              ["Install / run", "Not run (deps not installed in the scratch copy, to keep the shared machine quiet)."],
            ]}
          />
        </div>
      </Panel>

      <Panel
        title="Path 2 · Use an existing agent — the code this harness runs"
        description="Each block is read from disk. Compare against the doc's 'Use an existing agent' tab."
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Agent server (<code>npx tsx src/agent-server.ts</code>, here via <code>npm run dev</code>): the
            doc&apos;s file verbatim. The harness appends per-route mounts after the region.
          </p>
          <SourceCode file="backend/src/agent-server.ts" region="quickstart" />
          <SourceCode file="backend/package.json" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Runtime route. The doc&apos;s <code>app/api/copilotkit/route.ts</code> with{" "}
            <code>mode: &quot;single-route&quot;</code> became the catch-all multi-route handler, because
            the 1.89 client also calls <code>/info</code> and other sub-paths, and every other route adds
            its own agent here.
          </p>
          <SourceCode file="frontend/src/app/api/copilotkit/[[...slug]]/route.ts" />
          <SourceCode file="frontend/src/components/providers.tsx" />
          <SourceCode file="frontend/src/app/layout.tsx" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The doc&apos;s <code>app/page.tsx</code>, mounted at the{" "}
            <Link className="underline" href="/quickstart/demo-chat" target="_blank">
              demo route
            </Link>
            :
          </p>
          <SourceCode file="frontend/src/app/quickstart/demo-chat/page.tsx" />
        </div>
      </Panel>

      <Panel title="Verify the integration · Open Inspector">
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>
            <code>curl http://localhost:8000/health</code> → <code>{`{"status":"ok"}`}</code> (the
            Connection panel above does the same through <code>/agents</code>).
          </li>
          <li>Send the Try-it prompt in the demo — a streamed reply means the loop is connected.</li>
          <li>
            Click the Inspector button (bottom corner, localhost only). <b>Inspect → Agent</b> lists{" "}
            <code>default</code>; after a message, <b>Inspect → AG-UI Events</b> shows the run&apos;s
            events.
          </li>
          <li>
            <b>Rich Threads</b> shows the locked state with <b>Copy setup prompt</b>, because the shared
            runtime has no Intelligence (<code>/info</code> mode <code>&quot;sse&quot;</code>).
          </li>
        </ol>
      </Panel>

      <Panel
        title="Backend tools and state"
        description="The doc's bridge, verbatim, used by every route that needs backend tools or STATE_SNAPSHOT (not by this page's demo, which is text-only)."
      >
        <div className="space-y-4">
          <SourceCode file="backend/src/claude-agent-sdk-adapter.ts" region="create-adapter" />
          <SourceCode file="backend/src/claude-agent-sdk-adapter.ts" region="run" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The doc calls <code>buildBackendToolServer</code>, <code>normalizeClaudeAgentSdkModel</code>{" "}
            and the <code>Emit</code> / <code>ExecuteTool</code> types but never defines them. The harness
            definitions:
          </p>
          <SourceCode file="backend/src/claude-agent-sdk-adapter.ts" region="tool-server" />
          <SourceCode file="backend/src/doc-gaps.ts" />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            <b>Install command fails.</b>{" "}
            <code>
              npm install @anthropic-ai/claude-agent-sdk@^0.2.58 @anthropic-ai/sdk @ag-ui/claude-agent-sdk …
            </code>{" "}
            → <code>ERESOLVE</code>: the unpinned adapter resolves to 0.0.9, which peers{" "}
            <code>@anthropic-ai/claude-agent-sdk@0.3.306</code> exactly. 0.0.6 is the newest adapter whose
            peer range (<code>^0.2.58</code>) matches the doc&apos;s pin — used here.
          </li>
          <li>
            <b><code>@ag-ui/client@1.0.2</code> pin vs runtime 1.89.</b> The runtime types agents against
            its own <code>@ag-ui/client</code> 1.0.5, so <code>default: new HttpAgent(…)</code> fails
            type-checking. Runtime behaviour is fine; the shared route carries a{" "}
            <code>@ts-expect-error</code>.
          </li>
          <li>
            <b>Runtime route shape.</b> The doc&apos;s single-route <code>route.ts</code> exporting only{" "}
            <code>POST</code> is replaced by the multi-route catch-all — which is also what the CLI
            starter generates.
          </li>
          <li>
            <b>Undefined helpers.</b> <code>buildBackendToolServer</code>,{" "}
            <code>normalizeClaudeAgentSdkModel</code>, <code>Emit</code>, <code>ExecuteTool</code> are
            used by the &quot;Backend tools and state&quot; code but defined nowhere in the doc tree (see{" "}
            <code>doc-gaps.ts</code>).
          </li>
          <li>
            <b>AG-UI enforce warnings.</b> Adapter 0.0.6 emits <code>threadId</code>/<code>runId</code> on{" "}
            <code>TEXT_MESSAGE_*</code> events; the 1.89 client strips them and logs{" "}
            <code>[ag-ui][enforce] Removed unrecognised material …</code> in the browser console. Chat is
            unaffected.
          </li>
          <li>
            <b>Two paths, two env vocabularies.</b> The CLI starter uses{" "}
            <code>COPILOTKIT_AGENT_MODEL=anthropic:&lt;model&gt;</code>; the existing-agent path uses{" "}
            <code>CLAUDE_MODEL=&lt;model&gt;</code>. The starter&apos;s server is node:http, the doc&apos;s
            is Express, and the starter pins much older AG-UI packages (0.0.59).
          </li>
          <li>
            <b>The agent inherits the host machine&apos;s Claude setup.</b> Asked the verify prompt, the
            doc&apos;s <code>tools: []</code> agent answered that it can work with Asana, Jira, Confluence,
            Google Drive and Gmail — connectors from the developer&apos;s own Claude account, which the
            Claude Agent SDK process picked up. The doc does not mention isolating the SDK from local Claude
            Code settings.
          </li>
          <li>
            <b>CLI needs an account.</b> <code>copilotkit init</code> signs in and creates/selects a hosted
            Intelligence project before it scaffolds; the doc presents it as a local scaffold.
          </li>
        </ul>
        <div className="mt-4">
          <Callout tone="info" title="Harness note">
            The demo&apos;s <code>CopilotSidebar</code> has no <code>agentId</code>, exactly like the
            doc — it inherits <code>agent=&quot;default&quot;</code> from the root provider.
          </Callout>
        </div>
      </Panel>
    </div>
  );
}
