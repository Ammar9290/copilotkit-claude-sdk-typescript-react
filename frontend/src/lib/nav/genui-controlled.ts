/**
 * Nav entries for the "genui-controlled" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Generative UI · Controlled",
    routes: [
      {
        path: "/generative-ui/tool-based",
        title: "Components as Tools",
        docPath: "/claude-sdk-typescript/generative-ui/tool-based",
        summary:
          "useComponent registers a Recharts bar chart as a frontend tool; rendered in CopilotChat and in a headless list via CopilotChatToolCallsView.",
        status: "working",
        hasDemo: true,
        agentId: "gen-ui-tool-based",
      },
      {
        path: "/generative-ui/tool-rendering",
        title: "Tool Call Rendering",
        docPath: "/claude-sdk-typescript/generative-ui/tool-rendering",
        summary:
          "Backend tools via the doc bridge; built-in card, custom catch-all, per-tool WeatherCard/FlightListCard, group:true, group slot and every toolCallDisplay mode.",
        status: "working",
        statusNote:
          "Works as published once harness pieces the doc omits are added (executeTool, search_flights/get_stock_price/roll_d20 backends, shadcn Card/Badge, MyToolRow, ToolTimeline). Tool name arrives as get_weather (adapter strips mcp__copilotkit__), so the named renderer matches.",
        hasDemo: true,
        agentId: "tool-rendering",
      },
      {
        path: "/generative-ui/state-rendering",
        title: "State Rendering",
        docPath: "/claude-sdk-typescript/generative-ui/state-rendering",
        summary:
          "Backend set_notes writes notes into agent state; STATE_SNAPSHOT re-renders a side panel and an in-chat messageView.children block.",
        status: "partial",
        statusNote:
          "set_notes -> STATE_SNAPSHOT -> agent.state.notes renders (panel + messageView.children). But the doc's frontend samples read agent 'shared-state-streaming' / key `document` (and `state.searches`), which the page's own set_notes backend never writes, so the doc's 'write a short poem' check cannot pass; runAgenticLoop is never defined.",
        hasDemo: true,
        agentId: "state-rendering",
      },
    ],
  },
];
