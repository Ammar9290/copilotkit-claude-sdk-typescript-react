import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/quickstart" />

      <Panel
        title="What it demonstrates"
        actions={<Link href="/intelligence/quickstart/demo-chat" className="text-sm text-[var(--accent)] underline">Open demo →</Link>}
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The TypeScript path of the Intelligence quickstart: the existing runtime gets a{" "}
          <code>CopilotKitIntelligence</code> client and an <code>identifyUser</code> callback, is
          mounted multi-route, and the provider talks to it with <code>useSingleEndpoint=&#123;false&#125;</code>.
          The demo runs the doc&apos;s <code>/info</code> check in the browser and gives you a chat so
          the first message creates a Thread in the cloud project.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Hello — what can you do?"]}
            expect={<>The strip above the chat reads <code>mode: intelligence</code> with agents <code>intelligence-agent, intelligence-skills</code>. The reply streams. In the Inspector (kite icon) Home shows <b>Intelligence connected</b> and <b>Rich Threads</b> lists the new thread with your message.</>}
            fail={<><code>mode: sse</code> means <code>intelligence</code> was not passed. An auth error on the first request means the key is empty or from another project. A chat reply alone proves nothing: an SSE runtime replies too.</>}
          />
        </div>
      </Panel>

      <Panel title="How this maps to the doc">
        <Callout tone="premium" title="Needs a CopilotKit Intelligence project key">
          Uses <code>CPK_INTELLIGENCE_API_KEY</code> from <code>frontend/.env.local</code> (server only). Without it the
          runtime cannot connect and every thread call fails.
        </Callout>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>Only the TypeScript tab is implemented: the Python / Go / Ruby / C# runtimes need packages this repo does not install, and the harness runtime is TypeScript.</li>
          <li>The runtime lives at <code>/api/copilotkit-intelligence</code>, not the doc&apos;s <code>/api/copilotkit</code> (that path is the shared SSE runtime). It advertises two agents only, because a provider opens a realtime channel per advertised agent.</li>
          <li>The demo provider is nested inside the app&apos;s root provider, so the root Inspector stands down on this page and the nested one owns it.</li>
        </ul>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li><b>Observed:</b> <code>/info</code> returns <code>mode: &quot;intelligence&quot;</code>, the provider reaches <code>connected</code>, and the reply streams. <code>GET /api/copilotkit-intelligence/threads?agentId=intelligence-agent</code> then lists the new thread, named after the message, with <code>endUserId: harness-local</code>. The Inspector&apos;s &ldquo;Intelligence connected&rdquo; badge was not checked automatically (it lives in a shadow-DOM web component).</li>
          <li>The agent&apos;s reply listed Atlassian, Asana, Google Workspace and other connectors. The Claude Agent SDK process picks up the host machine&apos;s Claude settings and MCP servers, which affects every agent in the harness, not only this page (README §9).</li>
          <li><code>authenticateApplicationUser</code> is never defined by the doc. Here it reads <code>x-user-id</code> / <code>x-user-name</code> headers sent by the demo provider, which the doc permits only for a local single-user demo.</li>
          <li><code>agents</code> is a variable the doc never shows; it is inlined so the <code>HttpAgent</code> type mismatch (@ag-ui/client 1.0.2 vs 1.0.5, README §9) can carry its <code>@ts-expect-error</code>.</li>
          <li>The <code>/info</code> response reports <code>runtimeEntitlements.features.memory: false</code> for this project, but memory routes and tools still work (see User Memories).</li>
        </ul>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/api/copilotkit-intelligence/[[...slug]]/route.ts" },
            { file: "frontend/src/components/intelligence/intelligence-provider.tsx" },
            { file: "frontend/src/app/intelligence/quickstart/demo-chat/page.tsx" },
            { file: "frontend/src/components/intelligence/runtime-info.tsx" },
            { file: "backend/src/agents/intelligence.ts" },
          ]}
        />
      </Panel>
    </>
  );
}
