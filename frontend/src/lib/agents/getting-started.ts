/**
 * Agent ids the "getting-started" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/getting-started.ts`, where it is mounted at `POST /<id>`.
 * Agents that need their own runtime (Intelligence, A2UI, voice...) belong on
 * that group's own `/api/copilotkit-<name>` route instead, not here.
 *
 * The Quickstart uses the runtime's `default` agent (the doc's own), so it
 * adds nothing here.
 */
export const AGENT_IDS: string[] = [
  "build-with-agents",
  "agentic_chat",
  "prebuilt-sidebar",
  "prebuilt-popup",
  "chat-controls",
];
