"use client";

// #region doc-import
import { useAgent, UseAgentUpdate } from "@copilotkit/react-core/v2";
// #endregion doc-import
import { CopilotChat } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

/**
 * State rendering: the backend (`set_notes` through the doc bridge) writes
 * `notes` into agent state, the bridge emits STATE_SNAPSHOT, and this page
 * re-renders from `agent.state`.
 *
 * Agent id: the doc's frontend snippet subscribes to `"shared-state-streaming"`
 * (the State Streaming page's agent, which belongs to another route here); the
 * backend shown on THIS page is the `set_notes` route, mounted as
 * `state-rendering`. Harness glue: the id below.
 */
const AGENT_ID = "state-rendering";

type Prefs = { name?: string; tone?: "formal" | "casual" | "playful"; language?: string; interests?: string[] };
type State = { preferences?: Prefs; notes?: string[]; document?: string };

export default function Page() {
  // #region doc-use-agent
  // Subscribe to BOTH state changes and run-status changes. The former
  // drives the per-token document rerender; the latter toggles the
  // "LIVE" badge when the agent starts / stops.
  const { agent } = useAgent({
    agentId: AGENT_ID,
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });
  // #endregion doc-use-agent

  // #region doc-read-key
  const document = (agent.state as { document?: string }).document ?? "";
  // #endregion doc-read-key
  const state = (agent.state ?? {}) as State;
  const notes = state.notes ?? [];
  const prefs = state.preferences ?? {};

  // Harness glue: a tiny preferences editor so the doc's
  // `buildPreferencesPreamble` has something to read on the backend.
  const setPref = (patch: Partial<Prefs>) =>
    agent.setState({ ...state, preferences: { ...prefs, ...patch } });

  return (
    <DemoFrame parentPath="/generative-ui/state-rendering" subtitle={`agent: ${AGENT_ID} · STATE_SNAPSHOT → agent.state`}>
      <div className="grid h-full grid-cols-1 md:grid-cols-[1fr_320px]">
        <div className="min-h-0">
          {/* #region doc-message-view-children */}
          <CopilotChat
            agentId={AGENT_ID}
            messageView={{
              children: ({ messageElements, interruptElement }) => (
                <div>
                  {messageElements}
                  {/* doc renders `state.searches`; this backend writes `notes` */}
                  {notes.length > 0 && (
                    <div data-testid="in-chat-notes" className="my-2 rounded-lg border border-dashed border-indigo-300 px-3 py-2 text-xs">
                      <span className="font-semibold text-indigo-700">notes in agent state:</span>
                      {notes.map((n, i) => (
                        <div key={i}>📝 {n}</div>
                      ))}
                    </div>
                  )}
                  {interruptElement}
                </div>
              ),
            }}
          />
          {/* #endregion doc-message-view-children */}
        </div>

        <aside className="space-y-4 overflow-y-auto border-l border-slate-200 p-4 text-sm dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">agent.state</h2>
            {agent.isRunning && (
              <span data-testid="live-badge" className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                LIVE
              </span>
            )}
          </div>

          <section>
            <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">Preferences (you → agent)</h3>
            <input
              data-testid="pref-name"
              placeholder="Name"
              value={prefs.name ?? ""}
              onChange={(e) => setPref({ name: e.target.value })}
              className="mb-2 w-full rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            />
            <select
              data-testid="pref-tone"
              value={prefs.tone ?? ""}
              onChange={(e) => setPref({ tone: (e.target.value || undefined) as Prefs["tone"] })}
              className="w-full rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">tone…</option>
              <option value="formal">formal</option>
              <option value="casual">casual</option>
              <option value="playful">playful</option>
            </select>
          </section>

          <section>
            <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
              notes (agent → you, via set_notes)
            </h3>
            {notes.length === 0 ? (
              <p data-testid="notes-empty" className="text-xs italic text-slate-400">No notes yet.</p>
            ) : (
              <ul data-testid="notes-list" className="list-disc space-y-1 pl-4">
                {notes.map((n, i) => (
                  <li key={i} data-testid="note-item">{n}</li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
              document (the doc snippet&apos;s key)
            </h3>
            <pre data-testid="state-document" className="whitespace-pre-wrap rounded bg-slate-50 p-2 text-xs dark:bg-slate-900">
              {document || "(empty — this page's backend never writes `document`)"}
            </pre>
          </section>

          <section>
            <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">raw</h3>
            <pre data-testid="state-raw" className="overflow-x-auto rounded bg-slate-50 p-2 text-[10px] dark:bg-slate-900">
              {JSON.stringify(agent.state, null, 2)}
            </pre>
          </section>
        </aside>
      </div>
    </DemoFrame>
  );
}
