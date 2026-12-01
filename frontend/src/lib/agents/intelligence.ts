/**
 * Agent ids the "intelligence" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/intelligence.ts`, where it is mounted at `POST /<id>`.
 * Agents that need their own runtime (Intelligence, A2UI, voice...) belong on
 * that group's own `/api/copilotkit-<name>` route instead, not here.
 */
export const AGENT_IDS: string[] = [];
