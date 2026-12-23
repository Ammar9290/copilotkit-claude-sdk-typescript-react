/**
 * Nav entries for the "backend-runtime" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Backend · Runtime",
    routes: [
      {
        path: "/backend/copilot-runtime",
        title: "Copilot Runtime",
        docPath: "/claude-sdk-typescript/backend/copilot-runtime",
        summary:
          "The doc's minimal runtime route with its `default` BuiltInAgent, a `my_agent` HttpAgent to the Claude server, the `forwardHeaders` policy checked header by header, and agent-name routing via /info.",
        status: "working",
        hasDemo: true,
        agentId: "default",
        nestedProvider: true,
      },
      {
        path: "/backend/runtime-endpoints",
        title: "Runtime HTTP endpoints",
        docPath: "/claude-sdk-typescript/backend/runtime-endpoints",
        summary:
          "A raw HTTP console over every runtime route (multi-route on the shared runtime, single-route on its own), plus live provider/handler transport pairs.",
        status: "partial",
        statusNote:
          "Every route answers as documented, but a provider with useSingleEndpoint omitted never connects to the doc's single-route mount (POST-only exact path): it stays 'connecting' instead of auto-detecting. {false} against single-route also hangs in 'connecting'.",
        hasDemo: true,
        agentId: "default",
      },
      {
        path: "/backend/custom-agent",
        title: "Use any model router",
        docPath: "/claude-sdk-typescript/backend/custom-agent",
        summary:
          "Every BuiltInAgent factory-mode sample (AI SDK, TanStack AI, custom generator; tools, reasoning, context/state, forwardedProps) registered side by side on one runtime.",
        status: "partial",
        statusNote:
          "AI SDK Quick Start / async factory / tools / reasoning / forwardedProps and both custom-generator samples work. Every TanStack AI sample fails: RUN_ERROR 'chat() needs a threadId. Pass a non-empty string\u2026' (@tanstack/ai 1.7). AI SDK 'System Prompt, Context, and State' fails: 'AI_InvalidPromptError: System messages are not allowed in the prompt or messages fields'.",
        hasDemo: true,
        agentId: "aisdk-quickstart",
        nestedProvider: true,
      },
      {
        path: "/backend/agent-runner",
        title: "AgentRunner and persistence",
        docPath: "/claude-sdk-typescript/backend/agent-runner",
        summary:
          "SqliteAgentRunner persisting a thread across reloads and runner instances, the doc's MyRunner subclass with onConcurrentRun: \"supersede\", and an out-of-process check of the in-memory limits.",
        status: "working",
        hasDemo: true,
        agentId: "default",
        nestedProvider: true,
      },
      {
        path: "/backend/ag-ui",
        title: "Connect AG-UI agents",
        docPath: "/claude-sdk-typescript/backend/ag-ui",
        summary:
          "The doc's useAgent AgentStatus and EventLog snippets on `research-agent`, beside a raw capture of every AG-UI event the run streams.",
        status: "working",
        hasDemo: true,
        agentId: "research-agent",
      },
      {
        path: "/auth",
        title: "Authentication",
        docPath: "/claude-sdk-typescript/auth",
        summary:
          "A Bearer JWT forwarded provider → runtime (onRequest verifies, identifyUser scopes threads, onBeforeHandler checks ownership) → agent, which reports the identity it received.",
        status: "working",
        hasDemo: true,
        agentId: "default",
        nestedProvider: true,
      },
    ],
  },
];
