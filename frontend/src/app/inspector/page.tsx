import { Notes } from "@/components/backend-runtime/notes";
import { KeyValue, Panel } from "@/components/ui";

export default function Page() {
  return (
    <Notes
      path="/inspector"
      what={
        <>
          <p>
            The Inspector is an overlay that ships inside <code>@copilotkit/react-core</code>: no code is needed. The root
            provider (<code>components/providers.tsx</code>) leaves <code>enableInspector</code> on its default, so on
            localhost the launcher appears in the page corner. The demo gives each pane content: a chat on{" "}
            <code>default</code>, one frontend tool and one context entry.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Set the panel colour to lightgreen"],
        expect:
          "The panel turns green (frontend tool ran). In the Inspector: Agent lists `default`; AG-UI Events shows the run; Frontend Tools lists setPanelColor; Context lists the demo entry; Rich Threads is locked with a setup prompt (no Intelligence on the shared runtime).",
        fail: "No launcher: the page is not on localhost/127.0.0.1, or the root provider stood down (a nested <CopilotKit> owns the page).",
      }}
      sources={[
        { file: "frontend/src/app/inspector/demo-chat/page.tsx" },
        { file: "frontend/src/components/providers.tsx" },
        { file: "frontend/src/lib/inspector.ts" },
      ]}
      discrepancies={[
        <>
          The doc&apos;s only code sample (<code>enableInspector={"{false}"}</code>) is the opt-out; this app uses it per
          route via <code>lib/inspector.ts</code> because two inspectors on one page lock the tab (see that file).
        </>,
        <>
          <code>showDevConsole</code> is deprecated on <code>&lt;CopilotKit&gt;</code> 1.89 and no longer controls the
          Inspector, as the doc says.
        </>,
      ]}
    >
      <Panel title="What each pane shows (per the doc)">
        <KeyValue
          rows={[
            ["Home", "Project / runtime / service status; 'Copy setup prompt' when Intelligence is not connected."],
            ["Agent", "Connected agents, their runs and tool calls; tool errors route here."],
            ["AG-UI Events", "Raw events of the live connection; RUN_ERROR is highlighted and expanded."],
            ["Frontend Tools", "Only once a frontend tool is registered."],
            ["Context", "Readable / document context shared with the agent."],
            ["Generative UI", "Only with a `generativeUI` provider config: Surfaces, Catalog, Prompt tabs."],
            ["Rich Threads", "Saved threads with Intelligence; otherwise a locked setup view."],
            ["Automatic Learning", "Insights / Skills from Learning (Intelligence)."],
            ["Playground", "Experiment on a copy of a saved thread ('Try from here')."],
          ]}
        />
        <p className="mt-3 text-sm text-slate-600">
          To restore a permanently hidden Inspector, run in the browser console:{" "}
          <code>{'document.cookie = "cpk_inspector_dismissed_until=; Path=/; Max-Age=0"; localStorage.removeItem("cpk:inspector:dismissed_until");'}</code>
        </p>
      </Panel>
    </Notes>
  );
}
