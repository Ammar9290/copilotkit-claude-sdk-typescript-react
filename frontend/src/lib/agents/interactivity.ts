/**
 * Agent ids the "interactivity" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/interactivity.ts`, where it is mounted at `POST /<id>`.
 *
 * `/shared-state/rendering-in-app` uses the Quickstart's `default` agent (its
 * doc sample calls `useAgent()` with no id), so it adds nothing here.
 * The two `*-probe` ids are LLM-free harness probes, not doc agents.
 */
export const AGENT_IDS: string[] = [
  "shared-state-read-write",
  "shared-state-streaming",
  "readonly-state-agent-context",
  "hitl-in-chat",
  "gen-ui-interrupt",
  "gen-ui-interrupt-probe",
  "interrupt-headless",
  "governed-actions",
  "governed-actions-probe",
  "webmcp",
  "subagents",
];
