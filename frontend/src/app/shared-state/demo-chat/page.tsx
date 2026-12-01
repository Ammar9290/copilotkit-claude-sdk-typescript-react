"use client";

/**
 * /shared-state demo. The body below is the CopilotKit showcase's
 * `shared-state-read-write/page.tsx` (the doc page's Code tab) unchanged —
 * it contains both snippets the doc prints (`useAgent` read, the
 * `handlePreferencesChange` write). Harness glue is marked:
 *  - the `<DemoFrame>` wrapper,
 *  - `RerunWithHint`, the doc's "run it right away" snippet
 *    (`setState` + `addMessage` + `copilotkit.runAgent`), adapted to this
 *    demo's state shape (language lives under `preferences`).
 */
import React, { useEffect, useRef, useState } from "react";
import {
  CopilotKit,
  useAgent,
  UseAgentUpdate,
  useCopilotKit,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

import type { Preferences } from "../preferences-card";
import { DemoLayout } from "../demo-layout";
import { useSharedStateReadWriteSuggestions } from "../suggestions";

// #region showcase-page
const INITIAL_PREFERENCES: Preferences = {
  name: "",
  tone: "casual",
  language: "English",
  interests: [],
};

// Shape of the bidirectional shared state.
// - `preferences` is WRITTEN by the UI via agent.setState().
// - `notes` is WRITTEN by the agent via its `set_notes` tool and READ
//   by the UI via useAgent().
interface RWAgentState {
  preferences: Preferences;
  notes: string[];
}

function SharedStateReadWriteDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" agent="shared-state-read-write">
      <DemoContent />
      <RerunWithHint />
    </CopilotKit>
  );
}

function DemoContent() {
  // Subscribe the component to agent state changes. Any time the agent
  // mutates its state (e.g. via its `set_notes` tool) this hook fires,
  // we re-render, and the sidebar panels reflect the new values.
  const { agent } = useAgent({
    agentId: "shared-state-read-write",
    updates: [UseAgentUpdate.OnStateChanged],
  });

  useSharedStateReadWriteSuggestions();

  const agentState = agent.state as RWAgentState | undefined;
  const preferences = agentState?.preferences ?? INITIAL_PREFERENCES;
  const notes = agentState?.notes ?? [];
  const latestNotesRef = useRef(notes);

  useEffect(() => {
    latestNotesRef.current = notes;
  }, [notes]);

  // Seed initial preferences + empty notes into agent state once, so the
  // agent has something to read on the very first turn.
  useEffect(() => {
    if (!agentState?.preferences) {
      agent.setState({
        preferences: INITIAL_PREFERENCES,
        notes: [],
      } as RWAgentState);
    }
  }, [agent, agentState?.preferences]);

  // WRITE: every edit in the sidebar goes straight into agent state.
  // On the agent's next turn, `PreferencesInjectorMiddleware` reads this
  // back out of state and adds it to the system prompt — so the UI's
  // writes visibly steer the model.
  const handlePreferencesChange = (next: Preferences) => {
    agent.setState({
      preferences: next,
      notes: latestNotesRef.current, // preserve what the agent has written
    } as RWAgentState);
  };

  // WRITE: let the user clear the agent-authored notes from the UI.
  const handleClearNotes = () => {
    agent.setState({ preferences, notes: [] } as RWAgentState);
  };

  return (
    <DemoLayout
      preferences={preferences}
      notes={notes}
      onPreferencesChange={handlePreferencesChange}
      onClearNotes={handleClearNotes}
    />
  );
}
// #endregion showcase-page

// #region rerun-with-hint
/** Doc: "To run it right away, call copilotkit.runAgent({ agent }) after
 * setState ... add a hint message first". */
function RerunWithHint() {
  const { agent } = useAgent({ agentId: "shared-state-read-write" });
  const { copilotkit } = useCopilotKit();
  const [newLanguage, setNewLanguage] = useState("French");

  const apply = async () => {
    const state = (agent.state ?? {}) as RWAgentState;
    // doc: agent.setState({ language: newLanguage }) — harness: this demo
    // keeps language inside `preferences`, so merge it there instead.
    agent.setState({
      ...state,
      preferences: { ...(state.preferences ?? INITIAL_PREFERENCES), language: newLanguage },
    });
    agent.addMessage({
      id: crypto.randomUUID(),
      role: "user",
      content: `the language has been updated to ${newLanguage}`,
    });
    await copilotkit.runAgent({ agent });
  };

  return (
    <div
      data-testid="rerun-with-hint"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 text-xs shadow dark:border-slate-700 dark:bg-slate-900"
    >
      <span className="text-slate-500">setState + runAgent:</span>
      <input
        data-testid="rerun-language"
        value={newLanguage}
        onChange={(e) => setNewLanguage(e.target.value)}
        className="w-24 rounded border border-slate-300 px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-950"
      />
      <button
        type="button"
        data-testid="rerun-apply"
        onClick={() => void apply()}
        className="rounded bg-indigo-600 px-2 py-1 font-medium text-white"
      >
        Switch language &amp; run
      </button>
    </div>
  );
}
// #endregion rerun-with-hint

export default function Page() {
  return (
    <DemoFrame parentPath="/shared-state" subtitle="agent: shared-state-read-write">
      <SharedStateReadWriteDemo />
    </DemoFrame>
  );
}
