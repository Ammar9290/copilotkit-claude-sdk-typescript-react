/**
 * Agent ids the "chat-custom" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/chat-custom.ts`, where it is mounted at `POST /<id>`.
 * Agents that need their own runtime (Intelligence, A2UI, voice...) belong on
 * that group's own `/api/copilotkit-<name>` route instead, not here.
 *
 * Voice is not here: it has its own runtime (`/api/copilotkit-voice`) that
 * serves `voice-demo` from the Quickstart's root agent, as the doc does.
 */
export const AGENT_IDS: string[] = [
  "chat-customization-css",
  "chat-slots",
  "markdown-rendering",
  "headless-simple",
  "headless-complete",
  "reasoning-default",
  "reasoning-custom",
  "multimodal-attachments",
];
