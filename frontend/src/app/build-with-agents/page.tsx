import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Callout, CodeBlock, KeyValue, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/build-with-agents" />

      <Panel
        title="What it demonstrates"
        description="The page is setup for coding agents (skills + the CopilotKit MCP docs server), not an app feature. The runnable part is the MCP server: here a Claude Agent SDK agent is given the doc's MCP URL and the page's own acceptance prompt is sent to it."
      >
        <TryIt
          prompts={["Use CopilotKit's search-docs tool to find documentation for useFrontendTool."]}
          expect={
            <>
              A violet <b>CopilotKit MCP · search-docs</b> card appears with the query, flips to
              &quot;returned&quot; with a character count, and the reply summarises the{" "}
              <code>useFrontendTool</code> docs (pages like <code>reference/hooks/useFrontendTool</code>).
            </>
          }
          fail={
            <>
              No card and an answer from memory (the MCP server never connected or the tool was not
              allowed), or a permission-denied tool error (missing <code>allowedTools</code> entry under{" "}
              <code>permissionMode: &quot;dontAsk&quot;</code>).
            </>
          }
        />
      </Panel>

      <Panel
        title="MCP Docs Server — live"
        description="The doc registers the server with Cursor/Claude Code/Codex/…; the Claude Agent SDK takes the same URL as an mcpServers entry."
      >
        <div className="space-y-4">
          <SourceCode file="backend/src/agents/getting-started.ts" region="build-with-agents" />
          <SourceCode file="frontend/src/app/build-with-agents/demo-chat/page.tsx" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            For comparison, the doc&apos;s Claude Code registration (not run — it would edit this
            repo&apos;s <code>.mcp.json</code>):
          </p>
          <CodeBlock
            language="bash"
            code="claude mcp add --transport sse copilotkit-mcp https://mcp.copilotkit.ai/sse --scope project"
          />
        </div>
      </Panel>

      <Panel title="Checked from the command line (2026-11-20)">
        <KeyValue
          rows={[
            [
              "POST /mcp",
              <>
                <code>initialize</code> → 200, serverInfo <code>copilotkit-docs-mcp 1.0.0</code>, session id
                header. <code>tools/list</code> → <code>search-docs</code>, <code>search-code</code>,{" "}
                <code>search-ag-ui-docs</code>, <code>search-ag-ui-code</code>.
              </>,
            ],
            ["GET /sse", "200 (event stream opens)."],
            ["GET / (root)", "404 — as the Codex tab says."],
            [
              "npx skills add CopilotKit/CopilotKit/skills -y",
              <>
                Run in a scratch project: exit 0 after ~275 s on Windows. Installs <b>9</b> skills into{" "}
                <code>.agents/skills/</code>, symlinked into <code>.claude/skills/</code>:{" "}
                <code>copilotkit</code>, <code>copilotkit-cli</code>, <code>copilotkit-channels</code>,{" "}
                <code>channels-setup</code>, <code>setup-slack-channel</code>, <code>inspector-docs</code>,{" "}
                <code>inspector-workbench</code>, <code>intelligence-docs</code>,{" "}
                <code>intelligence-vocabulary</code>.
              </>,
            ],
          ]}
        />
        <div className="mt-4">
          <Callout tone="info" title="Not exercised">
            The per-editor setup steps (Cursor, Claude Web/Desktop, Windsurf, Cline, GitHub Copilot, Codex)
            configure third-party tools and have nothing to run inside this app.
          </Callout>
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            The page says there are two skills (<code>copilotkit</code>, <code>copilotkit-cli</code>) plus
            &quot;a few&quot; procedure skills; the <code>-y</code> install puts 9 into the project. They
            are all relevant, but the count reads as a surprise.
          </li>
          <li>
            <code>npx skills add … -y</code> is slow on Windows (~4.5 min); a 200 s timeout cut it off
            after 7 of 9 skills, leaving a partial install with no error.
          </li>
          <li>
            The Claude Code tab registers the <code>/sse</code> transport; the server also serves Streamable
            HTTP at <code>/mcp</code> (used here), which Codex&apos;s tab recommends.
          </li>
          <li>
            Harness glue: the <code>useRenderTool</code> card for <code>search-docs</code> is not from the
            doc — it only makes the server-side MCP call visible.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
