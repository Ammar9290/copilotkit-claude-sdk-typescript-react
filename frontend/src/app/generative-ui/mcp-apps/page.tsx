import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/mcp-apps" />

      <Panel
        title="What it demonstrates"
        actions={
          <Link href="/generative-ui/mcp-apps/demo-chat" className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A runtime-side setting (<code>mcpApps.servers</code>) attaches the MCP Apps middleware to the agent. The
          middleware lists the MCP server&apos;s UI-enabled tools, hands them to the agent as tools, executes the call
          on the MCP server, fetches the tool&apos;s UI resource and emits an <code>mcp-apps</code> activity that the
          provider&apos;s built-in renderer mounts as a sandboxed iframe. The page itself is a bare{" "}
          <code>&lt;CopilotChat /&gt;</code>. The server is the public Excalidraw MCP app the doc points at.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Draw a simple flowchart with Excalidraw: Start → Process → End"]}
            expect="An interactive Excalidraw whiteboard iframe inside the chat, drawn with the three boxes and arrows."
            fail="Prose only (the MCP tools never reached the agent), or a tool card with no iframe (the UI resource was not fetched)."
          />
        </div>
      </Panel>

      <Panel title="Runtime route">
        <SourceCode file="frontend/src/app/api/copilotkit-mcp-apps/[[...slug]]/route.ts" />
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/generative-ui/mcp-apps/demo-chat/page.tsx" />
      </Panel>

      <Panel title="Backend agent">
        <p className="mb-3 text-sm text-slate-700 dark:text-slate-300">
          A plain <code>ClaudeAgentAdapter</code> (<code>mcp-apps</code> in the group&apos;s agent file). The MCP tools
          arrive in <code>input.tools</code> like frontend tools; the adapter ends the run on the call and the
          runtime middleware executes it.
        </p>
        <SourceCode file="backend/src/agents/genui-controlled-open.ts" />
      </Panel>

      <Panel title="Not exercised here">
        <Callout tone="premium" title="MCP Apps with Intelligence — requires an Intelligence runtime">
          The doc&apos;s Intelligence variant (<code>intelligence</code> + <code>identifyUser</code> + the same{" "}
          <code>mcpApps</code>) is not mounted: a second Intelligence runtime would open realtime channels per agent,
          and thread-restore of MCP Apps is covered by the Intelligence routes. <code>mcpApps.modelContext</code> and{" "}
          <code>allowSameOriginFallback</code> need a widget that calls <code>ui/update-model-context</code> / storage;
          Excalidraw does neither, so they are not toggled.
        </Callout>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The first runtime sample uses <code>https://mcp.excalidraw.com</code> (no path); the Intelligence sample on the
            same page uses <code>https://mcp.excalidraw.com/mcp</code>. The bare origin answers MCP POSTs with a JSON body{" "}
            <code>{`{"redirect": "/mcp", "status": "308"}`}</code> (HTTP 308). The middleware&apos;s MCP client fetches with{" "}
            <code>redirect: &quot;error&quot;</code>, so with the doc&apos;s fallback the runtime logs{" "}
            <code>MCP tool discovery failed … TypeError: fetch failed — cause: unexpected redirect</code>, silently drops
            the server (<code>discoveryFailureMode: &quot;continue&quot;</code>), and the agent never sees an Excalidraw tool —
            Claude improvised with <code>ag_ui_update_state</code> instead and no widget rendered. The route therefore
            defaults <code>MCP_SERVER_URL</code> to <code>https://mcp.excalidraw.com/mcp</code> (harness glue, equivalent to
            setting the env var the doc reads). With that, Claude calls <code>create_view</code>, the stream carries an{" "}
            <code>ACTIVITY_SNAPSHOT</code> of type <code>mcp-apps</code>, and the Excalidraw widget draws the flowchart.
            Set <code>HARNESS_MCP_USE_DOC_DEFAULT=1</code> to reproduce the failure.
          </li>
          <li>
            The browser console warns that <code>create_view</code> has no tool-call renderer; the MCP App renders from the
            activity message, so this is noise, but the doc&apos;s &quot;no frontend code&quot; promise comes with a console
            warning.
          </li>
          <li>
            The runtime sample references <code>agents</code> with <code>// @ts-ignore -- see main route.ts</code>; neither
            is published. One <code>HttpAgent</code> is used.
          </li>
          <li>
            The demo&apos;s <code>Chat</code> (with suggestion pills) is not published; a bare chat is used.
          </li>
        </ul>
      </Panel>
    </>
  );
}
