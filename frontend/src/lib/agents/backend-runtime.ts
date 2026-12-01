/**
 * Agent ids the "backend-runtime" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/backend-runtime.ts`, where it is mounted at `POST /<id>`.
 * Agents that need their own runtime (Intelligence, A2UI, voice...) belong on
 * that group's own `/api/copilotkit-<name>` route instead, not here.
 *
 *  - research-agent         /backend/ag-ui (the doc's own agent id)
 *  - message-history-probe  /backend/message-history (`messageFilter` path)
 *
 * The group's other agents (header echo, auth, AgentCore stand-in,
 * self-managed) are reached through this group's own runtime routes or
 * directly from the browser, because those pages are about that wiring.
 */
export const AGENT_IDS: string[] = ["research-agent", "message-history-probe"];
