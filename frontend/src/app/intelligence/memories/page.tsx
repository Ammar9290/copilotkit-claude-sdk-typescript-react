import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/memories" />

      <Panel
        title="What it demonstrates"
        actions={<Link href="/intelligence/memories/demo-chat" className="text-sm text-[var(--accent)] underline">Open demo →</Link>}
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A <code>memory.access</code> policy on the Intelligence runtime turns on both memory surfaces: the
          runtime attaches <code>save_memory</code> / <code>recall_memory</code> / <code>forget_memory</code> to each
          agent run over MCP, and mounts the <code>/memories</code> routes behind <code>useMemories()</code>. The
          demo puts the doc&apos;s <code>MemoryList</code> beside a chat, so a memory the agent saves shows up in
          the list in real time.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "Remember that I prefer concise status updates.",
              "(new chat) How do I like my status updates?",
            ]}
            expect={<>As documented: the agent calls <code>save_memory</code> and a new row appears under <b>Your memories</b> without a reload. <b>Observed on this project:</b> the run gets no memory tools, only <code>copilotkit_knowledge_base_shell</code>, so the agent just acknowledges and nothing is saved. The browser half does work: realtime shows <code>connected</code>, a memory saved with the harness <b>Save</b> box (or over REST) appears within about 2.5 s, and <b>Forget</b> removes it.</>}
            fail={<>&ldquo;Memory is not available for this runtime&rdquo; means the routes 404 (no <code>memory</code> config). The agent replying &ldquo;I can&apos;t remember things&rdquo; means no memory tools reached the run. Forget returning 403 means the client grant is read-only.</>}
          />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <Callout tone="premium" title="Needs an Intelligence project with memory">
          Uses the cloud project key. Memory is resolved per organization from its entitlement.
        </Callout>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>The doc&apos;s policy calls an undefined <code>isFreePlan(user)</code>; that branch is dropped.</li>
          <li>The doc&apos;s policy gives the browser (<code>consumer === &quot;client&quot;</code>) read-only access, but the doc&apos;s own <code>MemoryList</code> renders a <b>Forget</b> button that needs write access. Read-only would 403 it, so the client gets <code>user: &quot;read-write&quot;</code> here.</li>
          <li><code>/info</code> reports <code>runtimeEntitlements.features.memory: false</code> for this Developer-plan project, yet the memory routes answer 200. The entitlement flag and actual access disagree.</li>
          <li><b>Agent tools missing.</b> With <code>memory.access</code> granting <code>read-write</code> to the agent, the runtime does attach the Intelligence MCP server to the run, but it lists only <code>copilotkit_knowledge_base_shell</code> (backend log: <code>Frontend tools detected: [mcp__intelligence__copilotkit_knowledge_base_shell]</code>). <code>save_memory</code> / <code>recall_memory</code> / <code>forget_memory</code> never appear. This matches the <code>memory: false</code> entitlement and contradicts the doc&apos;s note that Developer includes User Memory.</li>
          <li>The browser routes do not respect that entitlement: <code>GET/POST /memories</code> return 200/201, realtime deltas arrive, and <code>removeMemory</code> works.</li>
          <li>The harness adds a <b>Save</b> box that calls the hook&apos;s <code>addMemory</code> (it is in the hook&apos;s type but not on the page), so the list can be tested without the agent tools.</li>
          <li>No agent change is needed for the tools to reach the model: they ride in <code>input.tools</code>, which the Claude Agent SDK adapter exposes as an MCP server (shown by the knowledge-base tool arriving that way).</li>
        </ul>
      </Panel>

      <Panel title="Implementation">
        <SourceCode file="frontend/src/app/api/copilotkit-intelligence/[[...slug]]/route.ts" region="runtime" />
        <div className="mt-4">
          <SourceCodeGroup
            files={[
              { file: "frontend/src/app/intelligence/memories/memory-list.tsx" },
              { file: "frontend/src/app/intelligence/memories/demo-chat/page.tsx" },
              { file: "backend/src/agents/intelligence.ts" },
            ]}
          />
        </div>
      </Panel>
    </>
  );
}
