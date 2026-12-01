"use client";

import React, { useState } from "react";
import {
  CopilotSidebar,
  useFrontendTool,
  useFrontendTools,
} from "@copilotkit/react-core/v2";
import { z } from "zod";

import { DemoFrame } from "@/components/demo-frame";

import { Background, DEFAULT_BACKGROUND } from "./background";
import { useFrontendToolsSuggestions } from "./suggestions";

// Harness data for the doc's "Registering a list of tools" sample. The doc's
// `reports` and `navigate` are undefined; here navigate just records which
// report is "open" so the effect is visible.
const REPORTS = [
  { id: "q3-revenue", title: "Q3 revenue" },
  { id: "churn", title: "Customer churn" },
];

// #region doc
function Chat() {
  const [background, setBackground] = useState<string>(DEFAULT_BACKGROUND);
  const [openReport, setOpenReport] = useState<string | null>(null); // harness
  const [reports, setReports] = useState(REPORTS); // harness
  const navigate = React.useCallback((path: string) => setOpenReport(path), []); // harness
  useFrontendToolsSuggestions();

  useFrontendTool({
    name: "change_background",
    description:
      "Change the page background. Accepts any valid CSS background value — colors, linear or radial gradients, etc.",
    parameters: z.object({
      background: z
        .string()
        .describe("The CSS background value. Prefer gradients."),
    }),
    handler: async ({ background }) => {
      setBackground(background);
      return { status: "success" };
    },
  });

  // Doc "Registering a list of tools".
  useFrontendTools(
    reports.map((report) => ({
      name: `open_${report.id.replace(/-/g, "_")}`, // harness: tool names must be [a-zA-Z0-9_]
      description: `Open the ${report.title} report`,
      handler: async () => navigate(`/reports/${report.id}`),
    })),
    [navigate],
  );
  // #endregion doc

  return (
    <Background background={background}>
      <main className="h-full overflow-y-auto p-10" data-testid="frontend-tools-surface" data-background={background}>
        <h1 className="text-2xl font-semibold text-slate-900">Frontend Tools - Claude Agent Adapter</h1>
        <p className="mt-6 font-mono text-xs text-slate-700">
          current background: <span data-testid="current-background">{background}</span>
        </p>
        <section className="mt-8 max-w-md rounded-lg bg-white/70 p-4 text-sm text-slate-800 shadow">
          <h2 className="font-semibold">Dynamic tools (useFrontendTools)</h2>
          <ul className="mt-2 list-disc pl-5">
            {reports.map((r) => (
              <li key={r.id}>
                <code>open_{r.id.replace(/-/g, "_")}</code> — {r.title}
              </li>
            ))}
          </ul>
          <button
            type="button"
            data-testid="add-report"
            className="mt-2 rounded border border-slate-400 px-2 py-0.5 text-xs"
            onClick={() => setReports((rs) => (rs.length > 2 ? REPORTS : [...rs, { id: "nps", title: "NPS survey" }]))}
          >
            {reports.length > 2 ? "Remove NPS report" : "Add NPS report"}
          </button>
          <p className="mt-3">
            open report: <strong data-testid="open-report">{openReport ?? "none"}</strong>
          </p>
        </section>
      </main>
    </Background>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/frontend-tools" subtitle="agent: frontend-tools · useFrontendTool + useFrontendTools">
      <Chat />
      <CopilotSidebar agentId="frontend-tools" defaultOpen />
    </DemoFrame>
  );
}
