/**
 * The doc's "Extending a runner for a custom backend" sample —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner#extending-a-runner-for-a-custom-backend
 *
 * Verbatim, except (harness glue) each override records the call in
 * `RUNNER_LOG` where the doc's comments say "persist ..." / "re-hydrate ...",
 * so the demo can show the overrides actually run.
 */
import { InMemoryAgentRunner } from "@copilotkit/runtime/v2";

/** Harness: what the overrides saw, newest last (capped). */
export const RUNNER_LOG: { at: string; method: "run" | "connect"; threadId: string }[] = [];
const record = (method: "run" | "connect", threadId: string) => {
  RUNNER_LOG.push({ at: new Date().toISOString(), method, threadId });
  if (RUNNER_LOG.length > 50) RUNNER_LOG.shift();
};

// #region doc
export class MyRunner extends InMemoryAgentRunner {
  override run(request: Parameters<InMemoryAgentRunner["run"]>[0]) {
    // persist request.threadId / input here, then delegate
    record("run", request.threadId); // harness
    return super.run(request);
  }

  override connect(request: Parameters<InMemoryAgentRunner["connect"]>[0]) {
    // re-hydrate the thread from your store before re-attaching
    record("connect", request.threadId); // harness
    return super.connect(request);
  }
}
// #endregion doc
