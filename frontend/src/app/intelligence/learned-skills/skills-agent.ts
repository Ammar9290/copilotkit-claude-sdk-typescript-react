/**
 * Skill delivery — the doc's BuiltInAgent sample.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/learned-skills#builtinagent
 *
 * There is no Claude Agent SDK adapter on the page (the adapters are
 * BuiltInAgent, LangGraph Py/TS, Mastra, Google ADK, Microsoft Agent
 * Framework), so the only TypeScript option that needs no extra package is
 * BuiltInAgent. It runs inside the Next runtime, not on the Claude Agent SDK
 * server.
 *
 * Harness glue (each line marked):
 *  - model: the doc's `openai/gpt-6-luna` → `anthropic/claude-opus-4-8`, the
 *    harness's model (ANTHROPIC_API_KEY is in frontend/.env.local).
 *  - containerId: the doc's `support-learning` → `harness-learning`, the
 *    Learning Space this harness created in its Intelligence project.
 *  - revision omitted, as the doc says to follow the latest published Skills.
 *  - The key comes from `CPK_INTELLIGENCE_API_KEY` in the environment, which
 *    the doc names as the fallback.
 */
// #region doc
import { BuiltInAgent } from "@copilotkit/runtime/v2";

export const skillsAgent = new BuiltInAgent({
  model: "anthropic/claude-opus-4-8", // harness glue (doc: "openai/gpt-6-luna")
  prompt: "Follow the application's support policy.",
  learnedSkills: {
    containerId: "harness-learning", // harness glue (doc: "support-learning")
  },
});
// #endregion doc
