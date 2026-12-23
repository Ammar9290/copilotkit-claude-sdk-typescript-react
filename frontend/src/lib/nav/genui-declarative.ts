/**
 * Nav entries for the "genui-declarative" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Generative UI · Declarative",
    routes: [
      {
        path: "/generative-ui/components",
        title: "Components and surfaces",
        docPath: "/claude-sdk-typescript/generative-ui/components",
        summary:
          "Standard catalog on the provider (generativeUI={{ ui: standardUI }}); the runtime injects render_ui. Two sections: the doc's TanStack BuiltInAgent (OpenAI) and the Claude agent (step 3 only).",
        status: "partial",
        statusNote:
          "Doc's TanStack BuiltInAgent (step 2) is broken as published: TS2345 'threadId' missing on chat() and every run fails with 'Error: chat() needs a threadId. Pass a non-empty string…' (no reply). Step 3 with the Claude agent works: standardUI table surface ([data-generative-ui-root]) rendered via injected render_ui. In-place follow-up edit not confirmed.",
        hasDemo: true,
        agentId: "default",
        nestedProvider: true,
      },
      // ADDED (2026-12-08, owner's request): the eight sub-pages of Components and surfaces (React sidebar,
      // Generative UI > Declarative). Each runs on the shared runtime /api/copilotkit (the Quickstart's
      // Claude `default` agent), with its own nested provider. Status lives in assignment.json.
      ...(
        [
          ["surfaces", "Surfaces", "Named page targets (GenerativeUISurface): featured row, one per product, notes; errorBoundary on the provider."],
          ["catalogs", "Catalogs", "A custom createGenerativeUI catalog (acme/shop@1: ProductGrid + ProductCard) on the provider; exportA2UICatalog."],
          ["standard-catalog", "Standard catalog", "standardUI as it is, plus the page's extends / omit / overrides catalogs."],
          ["state-and-actions", "State and actions", "state + bind, functions + events, writable props: generated UI wired to an app cart."],
          ["theming", "Theming", "The provider's theme option on the standard components; dark mode by class."],
          ["transports", "Transports", "Tool transport (render_ui), markdown transport, agentIds."],
          ["markdown-mode", "Markdown mode", "transport: \"markdown\": the agent writes a2ui code blocks in its reply."],
          ["from-a2ui", "Adopt from A2UI", "The migrated provider and catalog (acme/flights@1: Airport, Arrow on standardUI)."],
        ] as const
      ).map(([sub, title, summary]) => ({
        path: `/generative-ui/components/${sub}`,
        title,
        docPath: `/claude-sdk-typescript/generative-ui/components/${sub}`,
        summary,
        status: "working" as const,
        hasDemo: true,
        agentId: "default",
        nestedProvider: true,
      })),
      {
        path: "/generative-ui/a2ui",
        title: "A2UI",
        docPath: "/claude-sdk-typescript/generative-ui/a2ui",
        summary:
          "A2UI v0.9: catalog on the provider (createCatalog) vs runtime a2ui.injectA2UITool with the basic catalog, plus the .a2ui-surface color variables and .dark mode.",
        status: "partial",
        statusNote:
          "Both setups work in the browser: A (catalog on provider, no runtime a2ui) drew Metric/PieChart/DataTable surfaces; B (runtime injectA2UITool, no catalog) drew a basic-catalog Card. Not implementable: the Python a2ui.* helpers and the 'opt out' getA2UITools() path (TS export exists only in @ag-ui/langgraph).",
        hasDemo: true,
        agentId: "declarative-gen-ui",
        nestedProvider: true,
      },
      {
        path: "/generative-ui/a2ui/dynamic-schema",
        title: "Dynamic Schema A2UI",
        docPath: "/claude-sdk-typescript/generative-ui/a2ui/dynamic-schema",
        summary:
          "Restored 2026-12-23 (back in the live sidebar): the page's dashboard catalog on the provider (a2ui={{ catalog: myCatalog }}), runtime with no a2ui block, generate_a2ui auto-injected.",
        status: "working",
        statusNote:
          "Probed 2026-12-23 on claude-opus-4-8: 3/4 runs render the dashboard from the provider catalog; 1 run the generated surface failed validation (Column: unrecognized key 'gap'). Result: assignment.json.",
        hasDemo: true,
        agentId: "declarative-gen-ui",
        nestedProvider: true,
      },
      {
        path: "/generative-ui/a2ui/fixed-schema",
        title: "Fixed Schema A2UI",
        docPath: "/claude-sdk-typescript/generative-ui/a2ui/fixed-schema",
        summary:
          "Restored 2026-12-23 (back in the live sidebar): flight_schema.json on the agent, backend display_flight tool returning a2ui_operations, runtime injectA2UITool: false, 5-component catalog on the provider.",
        status: "working",
        statusNote:
          "Probed 2026-12-23 on claude-opus-4-8: 2/2, the flight card renders (SFO → JFK, United, $289). Result: assignment.json.",
        hasDemo: true,
        agentId: "a2ui-fixed-schema",
        nestedProvider: true,
      },
      {
        path: "/generative-ui/json-render",
        title: "JSON Render",
        docPath: "/claude-sdk-typescript/generative-ui/json-render",
        summary:
          "Agent answers with one { root, elements } spec; a custom assistantMessage slot renders it through a @json-render/react registry (MetricCard, BarChart, PieChart).",
        status: "working",
        hasDemo: true,
        agentId: "byoc_json_render",
        nestedProvider: true,
      },
      {
        path: "/generative-ui/hashbrown",
        title: "Hashbrown",
        docPath: "/claude-sdk-typescript/generative-ui/hashbrown",
        summary:
          "Agent streams a { ui: [...] } envelope; @hashbrownai/react's useJsonParser + useUiKit render each finished component progressively.",
        status: "working",
        hasDemo: true,
        agentId: "declarative-hashbrown-demo",
        nestedProvider: true,
      },
    ],
  },
];
