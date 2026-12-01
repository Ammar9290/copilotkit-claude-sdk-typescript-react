/**
 * Agent ids the "threads-streams" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/threads-streams.ts`, where it is mounted at `POST /<id>`.
 *
 * `threads-agent` is deliberately NOT here: it is served only by the
 * Intelligence runtime at `/api/copilotkit-threads`, which advertises that one
 * agent (see `components/threads-streams/threads-runtime.ts`).
 */
export const AGENT_IDS: string[] = ["frontend-tools"];
