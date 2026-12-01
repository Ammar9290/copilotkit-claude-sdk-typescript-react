/**
 * Agent ids the "genui-controlled-open" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/genui-controlled-open.ts`, where it is mounted at `POST /<id>`.
 * Agents that need their own runtime (Intelligence, A2UI, voice...) belong on
 * that group's own `/api/copilotkit-<name>` route instead, not here.
 */
export const AGENT_IDS: string[] = ["gen-ui-tool-based", "tool-rendering", "state-rendering"];
