"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CopilotChat,
  useDefaultRenderTool,
  type CopilotChatToolCallGroupProps,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

import {
  CustomCatchallRenderer,
  type CatchallToolStatus,
} from "../custom-catchall-renderer";
import { ToolRenderers } from "../tool-renderers";

/**
 * One demo, every renderer setup on the doc page. Pick a renderer setup and a
 * `toolCallDisplay` mode in the toolbar (or `?variant=…&display=…`). Each
 * variant remounts its hooks, so only that setup's renderers are registered.
 * The toolbar and remount-by-key are harness glue; each variant body is the
 * doc's code.
 */

const AGENT_ID = "tool-rendering"; // harness glue: the doc's demo id

const VARIANTS = {
  "default": "useDefaultRenderTool() — built-in card",
  "custom-catchall": "Custom catch-all (CustomCatchallRenderer)",
  "per-tool": "Per-tool (get_weather, search_flights) + custom catch-all",
  "per-tool-default": "Per-tool + built-in card",
  "grouped-row": "Custom row with group: true",
  "timeline": "Built-in card + `group` slot (ToolTimeline)",
} as const;
type Variant = keyof typeof VARIANTS;

const DISPLAYS = ["grouped", "line", "stacked", "turn", "separate"] as const;
type Display = (typeof DISPLAYS)[number];

// ── "Default tool rendering (zero-config)" ──────────────────────────────
function DefaultCatchall() {
  // #region doc-default
  // Opt in to CopilotKit's built-in default tool-call card. Called with
  // no config so the package-provided `DefaultToolCallRenderer` is used
  // as the wildcard renderer — this is the "out-of-the-box" UI the cell
  // is meant to showcase.
  useDefaultRenderTool();
  // #endregion doc-default
  return null;
}

// ── "Custom catch-all" ──────────────────────────────────────────────────
function CustomCatchall() {
  // #region doc-custom-catchall
  // `useDefaultRenderTool` is a convenience wrapper around
  // `useRenderTool({ name: "*", ... })` — a single wildcard renderer
  // that handles every tool call not claimed by a named renderer.
  useDefaultRenderTool(
    {
      render: ({ name, parameters, status, result }) => (
        <CustomCatchallRenderer
          name={name}
          parameters={parameters}
          status={status as CatchallToolStatus}
          result={result}
        />
      ),
    },
    [],
  );
  // #endregion doc-custom-catchall
  return null;
}

// ── "Grouping tool calls": `useDefaultRenderTool({ render: MyToolRow, group: true })`
// `MyToolRow` is never published; this one-line row is harness glue.
function MyToolRow({ name, status }: { name: string; status: string }) {
  return (
    <div data-testid="my-tool-row" data-tool-name={name} className="flex items-center gap-2 py-1 font-mono text-xs">
      <span className={status === "complete" ? "text-emerald-600" : "text-amber-600"}>●</span>
      {name} <span className="text-slate-400">{status}</span>
    </div>
  );
}
function GroupedRow() {
  // #region doc-group-true
  useDefaultRenderTool({ render: MyToolRow, group: true });
  // #endregion doc-group-true
  return null;
}

// `ToolTimeline` — "your component, given the group's `calls` and a
// `renderCall` function". Never published; harness glue.
function ToolTimeline({ calls, renderCall }: CopilotChatToolCallGroupProps) {
  return (
    <ol data-testid="tool-timeline" className="my-2 border-l-2 border-indigo-300 pl-3">
      <li className="mb-1 text-[10px] uppercase tracking-wider text-indigo-600">
        timeline · {calls.length} call{calls.length === 1 ? "" : "s"}
      </li>
      {calls.map((c) => (
        <li key={c.toolCall.id}>{renderCall(c)}</li>
      ))}
    </ol>
  );
}

function Chat({ variant, display }: { variant: Variant; display: Display }) {
  return (
    <>
      {variant === "default" && <DefaultCatchall />}
      {variant === "custom-catchall" && <CustomCatchall />}
      {variant === "per-tool" && (
        <>
          <ToolRenderers />
          <CustomCatchall />
        </>
      )}
      {variant === "per-tool-default" && (
        <>
          <ToolRenderers />
          <DefaultCatchall />
        </>
      )}
      {variant === "grouped-row" && <GroupedRow />}
      {variant === "timeline" && <DefaultCatchall />}
      {variant === "timeline" ? (
        // #region doc-group-slot
        <CopilotChat
          agentId={AGENT_ID}
          messageView={{
            toolCallDisplay: display,
            assistantMessage: { toolCallsView: { group: ToolTimeline } },
          }}
        />
      ) : (
        // #endregion doc-group-slot
        // #region doc-tool-call-display
        <CopilotChat agentId={AGENT_ID} messageView={{ toolCallDisplay: display }} />
        // #endregion doc-tool-call-display
      )}
    </>
  );
}

function Demo() {
  const params = useSearchParams();
  const [variant, setVariant] = useState<Variant>(
    (params.get("variant") as Variant) in VARIANTS ? (params.get("variant") as Variant) : "per-tool",
  );
  const [display, setDisplay] = useState<Display>(
    DISPLAYS.includes(params.get("display") as Display) ? (params.get("display") as Display) : "grouped",
  );

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
        <label className="flex items-center gap-1">
          renderers
          <select
            data-testid="variant-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as Variant)}
            className="rounded border border-slate-300 bg-white px-1 py-0.5 dark:border-slate-700 dark:bg-slate-900"
          >
            {Object.entries(VARIANTS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1">
          toolCallDisplay
          <select
            data-testid="display-select"
            value={display}
            onChange={(e) => setDisplay(e.target.value as Display)}
            className="rounded border border-slate-300 bg-white px-1 py-0.5 dark:border-slate-700 dark:bg-slate-900"
          >
            {DISPLAYS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="min-h-0 flex-1" data-testid="tool-rendering-chat" data-variant={variant} data-display={display}>
        <Chat key={`${variant}:${display}`} variant={variant} display={display} />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/tool-rendering" subtitle={`agent: ${AGENT_ID} · backend tools via the doc bridge`}>
      <Suspense>
        <Demo />
      </Suspense>
    </DemoFrame>
  );
}
