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
