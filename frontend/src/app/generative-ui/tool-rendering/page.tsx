import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, KeyValue, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/tool-rendering" />

      <Panel
        title="What it demonstrates"
        actions={
          <Link href="/generative-ui/tool-rendering/demo-chat" className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Real backend tools (<code>get_weather</code> plus three harness tools) run on the Claude Agent SDK
          server through the doc&apos;s <code>buildBackendToolServer</code> bridge; the browser only receives the
          AG-UI tool-call events and chooses how to draw them. The demo toolbar switches between every renderer
          setup on the page — the zero-config built-in card, the custom catch-all, per-tool cards with a
          catch-all, a <code>group: true</code> custom row, the <code>group</code> slot — and every{" "}
          <code>toolCallDisplay</code> mode. Deep-link with <code>?variant=…&amp;display=…</code>.
        </p>
        <div className="mt-4 space-y-4">
          <TryIt
            prompts={["What's the weather in San Francisco?"]}
            expect="Default variant (per-tool): the doc's WeatherCard for San Francisco showing Sunny, 68°F, 55%, 10 mph — values that only exist in the backend result."
            fail="Placeholders (--) after completion = result not parsed; the custom catch-all card titled get_weather = the per-tool name did not match; prose only = the tool never ran."
          />
          <TryIt
            prompts={["Get the weather in Paris, the AAPL stock price and roll a d20"]}
            expect="Variant 'useDefaultRenderTool() — built-in card' + display 'grouped': one 'Used 3 tools' card that opens into a row per call. 'line' shows a quiet text line, 'stacked' a stack, 'turn' folds into 'Worked for …', 'separate' gives each its own card."
            fail="Every mode looks identical, or no card at all."
          />
        </div>
      </Panel>

      <Panel title="Variants in the demo">
        <KeyValue
          rows={[
            ["default", "useDefaultRenderTool() — built-in DefaultToolCallRenderer"],
            ["custom-catchall", "useDefaultRenderTool({ render: CustomCatchallRenderer })"],
            ["per-tool (initial)", "<ToolRenderers /> (get_weather, search_flights) + custom catch-all"],
            ["per-tool-default", "<ToolRenderers /> + built-in card"],
            ["grouped-row", "useDefaultRenderTool({ render: MyToolRow, group: true })"],
            ["timeline", "built-in card + messageView.assistantMessage.toolCallsView.group = ToolTimeline"],
          ]}
        />
      </Panel>

      <Panel title="The demo (frontend)">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/generative-ui/tool-rendering/demo-chat/page.tsx" },
            { file: "frontend/src/app/generative-ui/tool-rendering/tool-renderers.tsx" },
            { file: "frontend/src/app/generative-ui/tool-rendering/weather-card.tsx" },
            { file: "frontend/src/app/generative-ui/tool-rendering/flight-list-card.tsx" },
            { file: "frontend/src/app/generative-ui/tool-rendering/parse-json-result.ts" },
            { file: "frontend/src/app/generative-ui/tool-rendering/custom-catchall-renderer.tsx" },
          ]}
          note="tool-renderers.tsx, the cards, parse-json-result and custom-catchall-renderer are the doc's files verbatim (only relative import paths changed). _components/card.tsx and badge.tsx are harness stand-ins for shadcn/ui."
        />
      </Panel>

      <Panel title="The backend">
        <SourceCodeGroup
          files={[
            { file: "backend/src/agents/genui-controlled-open/weather-tool-backend.ts" },
            { file: "backend/src/agents/genui-controlled-open.ts", region: "tool-rendering" },
            { file: "backend/src/agents/genui-controlled-open/harness-tools.ts" },
          ]}
        />
        <div className="mt-4">
          <SourceCode file="backend/src/claude-agent-sdk-adapter.ts" region="tool-server" />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            <strong>Tool name reaching the browser.</strong> The bridge registers <code>get_weather</code> on the{" "}
            <code>copilotkit</code> MCP server, so Claude calls <code>mcp__copilotkit__get_weather</code>.{" "}
            <code>@ag-ui/claude-agent-sdk@0.0.6</code> strips the <code>mcp__&lt;server&gt;__</code> prefix (
            <code>stripMcpPrefix</code>) before emitting <code>TOOL_CALL_START</code>, so the browser receives{" "}
            <code>get_weather</code> and <code>useRenderTool(&#123; name: &quot;get_weather&quot; &#125;)</code>{" "}
            matches. Verified 2026-11-20: the raw SSE from <code>POST /tool-rendering</code> carries{" "}
            <code>toolCallName: &quot;get_weather&quot;</code> (and <code>name: &quot;get_weather&quot;</code> in MESSAGES_SNAPSHOT), and the
            WeatherCard rendered with the result values. The old app&apos;s prefixed-name failure does not reproduce.
          </li>
          <li>
            Only <code>get_weather</code> has a published backend. <code>search_flights</code> (which has a published
            FlightListCard renderer), <code>get_stock_price</code> and <code>roll_d20</code> are harness tools so the
            per-tool and catch-all renderers have real calls to draw.
          </li>
          <li>
            The <code>executeTool</code> that joins <code>GET_WEATHER_TOOL</code>/<code>getWeather()</code> to the
            bridge is never published; a five-line switch is used.
          </li>
          <li>
            <code>./_components/card</code> and <code>./_components/badge</code> (shadcn/ui) are imported by the doc&apos;s
            catch-all but not published. <code>MyToolRow</code> and <code>ToolTimeline</code> are named but not
            published.
          </li>
          <li>
            The callout says requests that carry frontend tools use a &quot;direct Anthropic path&quot;; that path is
            not published on this page, and this demo sends no frontend tools.
          </li>
        </ul>
        <div className="mt-3">
          <Callout tone="info">
            Shared files: the bridge (<code>backend/src/claude-agent-sdk-adapter.ts</code>) and its doc-gap helpers (
            <code>backend/src/doc-gaps.ts</code>) are the repo-wide copy used by every backend-tool route.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
