/**
 * Harness-owned nav: the "Other" doc group plus this repo's own tooling.
 *
 * ── Retired pages ──────────────────────────────────────────────────────────
 * The 2026-11 doc restructure removed four pages this repo used to test. Kept
 * commented out (not deleted) on request; their code lives under
 * `frontend/src/_retired/app/...` and `backend/_retired/agents/...`, outside
 * routing and type-checking. To revive one: move its folder back under
 * `src/app/`, restore its backend agent, and uncomment its entry here.
 *
 *   {
 *     path: "/agent-config",
 *     title: "Agent Config",
 *     docPath: "/claude-sdk-typescript/agent-config",          // 404 in new nav
 *     summary: "Forwarded agent config (tone/expertise) read by the agent.",
 *     status: "working",
 *     hasDemo: true,
 *   },
 *   {
 *     path: "/programmatic-control",
 *     title: "Programmatic Control",
 *     docPath: "/claude-sdk-typescript/programmatic-control",  // removed from nav
 *     summary: "useAgent().addMessage + runAgent from a button, no chat input.",
 *     status: "working",
 *     hasDemo: true,
 *   },
 *   {
 *     path: "/generative-ui/a2ui/dynamic-schema",
 *     title: "A2UI · Dynamic Schema",
 *     docPath: "/claude-sdk-typescript/generative-ui/a2ui/dynamic-schema", // merged into /generative-ui/a2ui
 *     summary: "Runtime-injected generate_a2ui tool against a custom catalog.",
 *     status: "working",
 *     hasDemo: true,
 *   },
 *   {
 *     path: "/generative-ui/a2ui/fixed-schema",
 *     title: "A2UI · Fixed Schema",
 *     docPath: "/claude-sdk-typescript/generative-ui/a2ui/fixed-schema",   // merged into /generative-ui/a2ui
 *     summary: "Backend display_flight tool emitting a fixed A2UI schema.",
 *     status: "working",
 *     hasDemo: true,
 *   },
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Other · Contributing",
    routes: [
      {
        path: "/contributing/code-contributions",
        title: "Code Contributions",
        docPath: "/claude-sdk-typescript/contributing/code-contributions",
        summary: "How to contribute code to CopilotKit itself — reference only, nothing to run in this harness.",
        status: "reference",
      },
      {
        path: "/contributing/docs-contributions",
        title: "Documentation Contributions",
        docPath: "/claude-sdk-typescript/contributing/docs-contributions",
        summary: "How to contribute to the CopilotKit docs — reference only.",
        status: "reference",
      },
    ],
  },
  {
    title: "Harness",
    routes: [
      {
        path: "/doc-sync",
        title: "Doc drift",
        docPath: "/claude-sdk-typescript/quickstart",
        summary:
          "Re-fetches the markdown behind every tracked doc page and diffs it against the stored snapshot, flagging changes inside code blocks.",
        status: "reference",
      },
    ],
  },
];
