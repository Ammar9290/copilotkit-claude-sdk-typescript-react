"use client";

/**
 * /shared-state/rendering-in-app demo.
 *
 * `Page` below is the doc's `app/page.tsx` verbatim (nested `<CopilotKit
 * runtimeUrl="/api/copilotkit">` with no `agent`, `<Canvas />` +
 * `<CopilotSidebar />`); `../Canvas.tsx` is the doc's `components/Canvas.tsx`.
 * Both talk to the Quickstart's `default` agent, exactly as the doc says.
 *
 * Harness glue (marked): the `<DemoFrame>`, a little CSS for the doc's
 * `app-shell` / `canvas` class names (the doc ships no styles), and
 * `ToggleItems`, which calls the doc's `toggleItem` handler from buttons.
 */
import { CopilotKit, CopilotSidebar, useAgent } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

import { Canvas } from "../Canvas";

// #region doc-page
function DocPage() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit">
      <div className="app-shell">
        {/* Your app UI, driven by agent.state */}
        <Canvas />
        {/* Chat is just another consumer of the same agent */}
        <CopilotSidebar />
        {/* harness: buttons wired to the doc's toggleItem */}
        <ToggleItems />
      </div>
    </CopilotKit>
  );
}
// #endregion doc-page

// #region toggle-item
type Item = { id: string; label: string; done: boolean };

function ToggleItems() {
  const { agent } = useAgent();

  // doc: "Writing back from the main view" (verbatim)
  function toggleItem(id: string) {
    agent.setState({
      ...agent.state,
      items: (agent.state?.items ?? []).map((it: Item) =>
        it.id === id ? { ...it, done: !it.done } : it,
      ),
    });
  }

  const items = ((agent.state ?? {}) as { items?: Item[] }).items ?? [];
  return (
    <div data-testid="toggle-items" className="harness-toggles">
      <span>harness · toggleItem():</span>
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          data-testid={`toggle-${it.id}`}
          data-done={it.done}
          onClick={() => toggleItem(it.id)}
        >
          {it.done ? "☑" : "☐"} {it.label}
        </button>
      ))}
    </div>
  );
}
// #endregion toggle-item

export default function Page() {
  return (
    <DemoFrame parentPath="/shared-state/rendering-in-app" subtitle="agent: default (Quickstart)">
      <style>{`
        .app-shell { height: 100%; overflow-y: auto; padding: 2rem; }
        .canvas { max-width: 36rem; }
        .canvas h1 { font-size: 1.5rem; font-weight: 600; margin-bottom: 1rem; }
        .canvas ul { display: grid; gap: .5rem; }
        .canvas li { border: 1px solid #e2e8f0; border-radius: .75rem; padding: .6rem .9rem; }
        .canvas li[data-done="true"] { text-decoration: line-through; color: #64748b; background: #f0fdf4; }
        .harness-toggles { margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; font-size: .75rem; color: #64748b; }
        .harness-toggles button { border: 1px solid #cbd5e1; border-radius: .5rem; padding: .25rem .5rem; color: #0f172a; }
      `}</style>
      <DocPage />
    </DemoFrame>
  );
}
