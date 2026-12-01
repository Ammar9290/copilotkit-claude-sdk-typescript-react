/**
 * Nav entries for the "intelligence" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Intelligence · Get started",
    routes: [
      {
        path: "/intelligence/overview",
        title: "Overview",
        docPath: "/claude-sdk-typescript/intelligence/overview",
        summary: "Map of what Intelligence adds (streams, memory, learning, channels, analytics) and where each one is tested in this harness.",
        status: "reference",
        statusNote: "Landing page with feature cards only; nothing to run. Each feature is exercised on its own route.",
        premium: true,
      },
      {
        path: "/intelligence/quickstart",
        title: "Quickstart",
        docPath: "/claude-sdk-typescript/intelligence/quickstart",
        summary: "Runtime with CopilotKitIntelligence + identifyUser, multi-route provider; /info reports mode \"intelligence\" and a message creates a cloud Thread.",
        status: "working",
        hasDemo: true,
        agentId: "intelligence-agent",
        nestedProvider: true,
        premium: true,
      },
      {
        path: "/intelligence/intelligence-platform",
        title: "Architecture",
        docPath: "/claude-sdk-typescript/intelligence/intelligence-platform",
        summary: "Frontend / runtime / Intelligence layers, project boundaries, realtime sync and the cloud vs self-hosted contract.",
        status: "reference",
        statusNote: "Architecture explainer; no code samples. The runtime it describes is the one the Quickstart demo runs.",
        premium: true,
      },
      {
        path: "/intelligence/plans",
        title: "Plans",
        docPath: "/claude-sdk-typescript/intelligence/plans",
        summary: "Developer / Pro / Team / Enterprise and which Intelligence features each includes, compared with the entitlement this project's runtime reports.",
        status: "reference",
        statusNote: "Pricing page; nothing to run. Requires a CopilotKit account to change plans.",
        premium: true,
      },
    ],
  },
];
