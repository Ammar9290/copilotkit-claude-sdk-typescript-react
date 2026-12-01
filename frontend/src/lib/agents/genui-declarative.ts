/**
 * Agent ids the "genui-declarative" group registers on the SHARED runtime
 * (`/api/copilotkit`). Each id must also exist in
 * `backend/src/agents/genui-declarative.ts`, where it is mounted at `POST /<id>`.
 * Agents that need their own runtime (Intelligence, A2UI, voice...) belong on
 * that group's own `/api/copilotkit-<name>` route instead, not here.
 *
 * Every page in this group runs on its own runtime, so nothing goes on the
 * shared one. The ids below are exported for those runtimes.
 */
export const AGENT_IDS: string[] = [];

/** /api/copilotkit-components — the Claude agent for "step 3 only". */
export const COMPONENTS_AGENT_ID = "gen-ui-components";
/** /api/copilotkit-a2ui — catalog on the provider. */
export const A2UI_CATALOG_AGENT_ID = "declarative-gen-ui";
/** /api/copilotkit-a2ui-inject — `a2ui: { injectA2UITool: true }`, no catalog. */
export const A2UI_INJECT_AGENT_ID = "a2ui-runtime-inject";
/** The JSON Render doc demo's `AGENT_ID`. */
export const JSON_RENDER_AGENT_ID = "byoc_json_render";
/** The Hashbrown doc demo's `agent` prop. */
export const HASHBROWN_AGENT_ID = "declarative-hashbrown-demo";
