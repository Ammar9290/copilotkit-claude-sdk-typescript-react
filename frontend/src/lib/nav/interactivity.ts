/**
 * Nav entries for the "interactivity" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Interactivity · Shared State",
    routes: [
      {
        path: "/shared-state",
        title: "Shared State",
        docPath: "/claude-sdk-typescript/shared-state",
        summary:
          "Two-way state: the UI writes preferences with agent.setState, the agent writes notes with a set_notes backend tool through the doc's runWithClaudeAgentSdk bridge (STATE_SNAPSHOT after the tool result).",
        status: "working",
        hasDemo: true,
        agentId: "shared-state-read-write",
        nestedProvider: true,
      },
      {
        path: "/shared-state/rendering-in-app",
        title: "Render agent state in your app",
        docPath: "/claude-sdk-typescript/shared-state/rendering-in-app",
        summary:
          "The doc's <Canvas> renders agent.state in the main view next to a CopilotSidebar, both on the Quickstart default agent; the agent edits the list via the adapter's built-in ag_ui_update_state tool, the UI via toggleItem.",
        status: "working",
        hasDemo: true,
        agentId: "default",
        nestedProvider: true,
      },
      {
        path: "/shared-state/streaming",
        title: "State Streaming",
        docPath: "/claude-sdk-typescript/shared-state/streaming",
        summary:
          "write_document's `document` argument is copied into state token by token by the doc's emitStreamingDocumentState; the document view grows live while the LIVE badge follows agent.isRunning.",
        status: "partial",
        statusNote:
          "Streaming works end to end, but only through harness glue: the doc's emitStreamingDocumentState consumes raw Anthropic stream events from an unpublished direct Messages-API loop; the doc bridge (ClaudeAgentAdapter) never exposes raw events, so a 2-case tap re-shapes AG-UI TOOL_CALL_START/ARGS into that shape.",
        hasDemo: true,
        agentId: "shared-state-streaming",
        nestedProvider: true,
      },
      {
        path: "/shared-state/agent-readonly",
        title: "Agent Read-Only Context",
        docPath: "/claude-sdk-typescript/shared-state/agent-readonly",
        summary:
          "Three useAgentContext entries (name, timezone, recent activity) reach Claude's system prompt on every run; the agent reads them, never writes them.",
        status: "working",
        hasDemo: true,
        agentId: "readonly-state-agent-context",
        nestedProvider: true,
      },
    ],
  },
  {
    title: "Interactivity · Human-in-the-loop",
    routes: [
      {
        path: "/human-in-the-loop",
        title: "HITL Overview",
        docPath: "/claude-sdk-typescript/human-in-the-loop",
        summary:
          "useHumanInTheLoop registers book_call; Claude calls it, the adapter halts, the TimePickerCard renders in chat and respond() resumes the same Claude session with the chosen slot.",
        status: "working",
        hasDemo: true,
        agentId: "hitl-in-chat",
        nestedProvider: true,
      },
      {
        path: "/human-in-the-loop/useInterrupt",
        title: "Pausing the Agent for Input",
        docPath: "/claude-sdk-typescript/human-in-the-loop/useInterrupt",
        summary:
          "The doc's gen-ui-interrupt useInterrupt renderer, against Claude (never fires) and against an LLM-free harness probe that emits on_interrupt (fires and resumes).",
        status: "broken",
        statusNote:
          "No picker ever appears against Claude (waited 90s; Claude replies that 'the scheduling tool (schedule_meeting) isn't available'): @ag-ui/claude-agent-sdk 0.0.6 never emits an on_interrupt CUSTOM event or a RUN_FINISHED interrupt outcome, the doc sample registers no tool, and the backend snippet is missing ('backend-tool-call' region). The page's prose says useHumanInTheLoop is used instead, contradicting its own code. The same component works against the harness probe (/human-in-the-loop/useInterrupt/probe).",
        hasDemo: true,
        agentId: "gen-ui-interrupt",
        nestedProvider: true,
      },
      {
        path: "/human-in-the-loop/headless",
        title: "Headless Interrupts",
        docPath: "/claude-sdk-typescript/human-in-the-loop/headless",
        summary:
          "A Promise-returning useFrontendTool (schedule_meeting) with render: () => null; the picker lives in an app surface outside the chat and resolving it resumes the agent.",
        status: "partial",
        statusNote:
          "The page publishes no code for this framework (region 'headless-promise-primitives' missing); the working demo is reconstructed from its prose. The showcase file behind the Code tab waits for an on_interrupt event the Claude adapter never emits.",
        hasDemo: true,
        agentId: "interrupt-headless",
        nestedProvider: true,
      },
      {
        path: "/human-in-the-loop/governed-actions",
        title: "Governed Action Approval UI",
        docPath: "/claude-sdk-typescript/human-in-the-loop/governed-actions",
        summary:
          "A GovernedAction envelope rendered by the doc's GovernedActionCard: tool-call approval via useHumanInTheLoop on Claude, inline useInterrupt approval on a harness probe.",
        status: "partial",
        statusNote:
          "The useHumanInTheLoop pattern works on Claude. The inline useInterrupt pattern cannot fire (adapter never interrupts) and its sample fails tsc (render returns null; 1.89 types it as ReactElement) — it only works against the harness probe.",
        hasDemo: true,
        agentId: "governed-actions",
        nestedProvider: true,
      },
      {
        path: "/webmcp",
        title: "WebMCP",
        docPath: "/claude-sdk-typescript/webmcp",
        summary:
          "useFrontendTool({ webmcp }) mirrors searchOrders onto document.modelContext; the same handler answers a WebMCP call and the chat agent.",
        status: "partial",
        statusNote:
          "Registration, schema, annotations and execute() verified against a harness test double of document.modelContext; native WebMCP (Chrome 149+ origin trial/flag) was not available, so no real browser agent was exercised.",
        hasDemo: true,
        agentId: "webmcp",
      },
    ],
  },
  {
    title: "Agent Capabilities",
    routes: [
      {
        path: "/multi-agent/subagents",
        title: "Sub-agents",
        docPath: "/claude-sdk-typescript/multi-agent/subagents",
        summary:
          "A supervisor delegates to research / writing / critique sub-agents (backend tools on the doc bridge, one Messages-API call each); delegations stream into state and the DelegationLog renders them live.",
        status: "working",
        hasDemo: true,
        agentId: "subagents",
        nestedProvider: true,
      },
    ],
  },
];
