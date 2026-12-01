/**
 * Automatic Learning — "Manage Learning from your server".
 * https://docs.copilotkit.ai/claude-sdk-typescript/learning#manage-learning-from-your-server
 *
 * GET  → the doc's "Select a container and start a run" reads plus
 *        "Review a proposed Skill" list (no write).
 * POST → `startLearningRun` (only when the tester clicks the button).
 *
 * Harness glue: wrapping the doc's statements in route handlers, the
 * container id ("expense-review" → "harness-learning"), and returning
 * PlatformRequestError fields as JSON. This harness has no app users to
 * authorize, which the doc requires before calling these methods in a real app.
 */
import { CopilotKitIntelligence } from "@copilotkit/runtime/v2";

const CONTAINER_ID = "harness-learning";

// #region doc
const intelligence = new CopilotKitIntelligence({
  apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,
});
// #endregion doc

function fail(error: unknown) {
  const e = error as { status?: number; code?: string; retryable?: boolean; message?: string };
  return Response.json(
    { error: { status: e.status ?? null, code: e.code ?? null, retryable: e.retryable ?? null, message: e.message ?? String(error) } },
    { status: 502 },
  );
}

export async function GET() {
  try {
    // #region read
    const page = await intelligence.experimental.learning.listLearningContainers();
    const container = await intelligence.experimental.learning.getLearningContainer({
      containerId: CONTAINER_ID,
    });
    const runs = await intelligence.experimental.learning.listLearningRuns({
      containerId: container.id,
    });
    const candidates = await intelligence.experimental.learning.listLearningCandidates({
      containerId: CONTAINER_ID,
    });
    // #endregion read
    return Response.json({ containers: page.containers, container, runs, candidates });
  } catch (error) {
    return fail(error);
  }
}

export async function POST() {
  try {
    // Call only after the authorized user requests a manual run.
    const admittedRun = await intelligence.experimental.learning.startLearningRun({
      containerId: CONTAINER_ID,
    });
    return Response.json({ admittedRun });
  } catch (error) {
    return fail(error);
  }
}
