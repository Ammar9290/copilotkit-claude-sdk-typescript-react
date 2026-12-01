"use client";

import { CopilotChat, useRenderTool } from "@copilotkit/react-core/v2";
import { z } from "zod";

import { DemoFrame } from "@/components/demo-frame";

/**
 * Build with agents — the page's acceptance test, run against a real agent.
 * https://docs.copilotkit.ai/claude-sdk-typescript/build-with-agents#mcp-docs-server
 *
 * The page has no frontend code: it registers `https://mcp.copilotkit.ai/mcp`
 * with a coding agent and asks it to call `search-docs`. Here the agent is a
 * Claude Agent SDK agent (`backend/src/agents/getting-started.ts`, region
 * `build-with-agents`) with that URL in `mcpServers`, so the same test runs in
 * the browser: the remote tool executes server-side inside the SDK, and the
 * AG-UI stream carries its TOOL_CALL_* events here.
 *
 * Harness glue (not from the doc): the `useRenderTool` card below, which only
 * exists to make the remote tool call visible and assertable.
 */
const AGENT_ID = "build-with-agents";

function SearchDocsCard() {
  useRenderTool(
    {
      name: "search-docs",
      agentId: AGENT_ID,
      parameters: z.object({ query: z.string(), limit: z.number().optional() }),
      render: ({ status, parameters, result }) => (
        <div
          data-testid="mcp-search-docs-card"
          data-status={status}
          className="my-2 rounded-lg border border-violet-300 bg-violet-50 px-3 py-2 text-sm text-violet-950 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-100"
        >
          <p className="font-semibold">
            CopilotKit MCP · search-docs{" "}
            <span className="font-normal opacity-70">
              ({status === "complete" ? "returned" : "running…"})
            </span>
          </p>
          {parameters?.query && (
            <p className="mt-0.5">
              query: <code data-testid="mcp-search-docs-query">{parameters.query}</code>
            </p>
          )}
          {status === "complete" && typeof result === "string" && (
            <p data-testid="mcp-search-docs-result" className="mt-1 text-xs opacity-80">
              {result.length.toLocaleString()} chars of documentation returned
            </p>
          )}
        </div>
      ),
    },
    [],
  );
  return null;
}

export default function Page() {
  return (
    <DemoFrame
      parentPath="/build-with-agents"
      subtitle={`agent: ${AGENT_ID} · mcpServers: https://mcp.copilotkit.ai/mcp`}
    >
      <SearchDocsCard />
      <div className="mx-auto h-full w-full max-w-4xl">
        <CopilotChat agentId={AGENT_ID} />
      </div>
    </DemoFrame>
  );
}
