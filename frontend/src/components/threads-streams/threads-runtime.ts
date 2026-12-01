/**
 * The Intelligence-mode Copilot Runtime behind every Threads / AG-UI Streams
 * route. Mounted at `/api/copilotkit-threads` by
 * `app/api/copilotkit-threads/[[...slug]]/route.ts`, and imported directly by
 * the /intelligence/server-side-runs server action (`runAgentInThread` takes
 * the configured runtime).
 *
 * Built from the docs' runtime config, which is the same on every page that
 * shows it:
 *   https://docs.copilotkit.ai/claude-sdk-typescript/headless-threads#configure-your-runtime-with-copilotkit-intelligence
 *   https://docs.copilotkit.ai/claude-sdk-typescript/threads-lifecycle#scope-copilotkit-threads-to-the-signed-in-user
 *   https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/quickstart#connect-your-runtime
 *
 * Harness departures (each one marked below):
 *  - ONE agent, `threads-agent`, instead of the doc's `default`: `default` is
 *    the Quickstart's agent on the shared runtime, and a provider opens a
 *    realtime thread channel per agent an Intelligence runtime advertises, so
 *    this runtime advertises exactly one.
 *  - `identifyUser` reads the harness's demo identity headers. The docs call
 *    `verifyAppSession(request)` / `authenticateApplicationUser(request)`,
 *    which no page defines; the docs themselves say a fixed identity is only
 *    acceptable for a local single-user demo, which this is.
 *  - `licenseToken` is passed only if `COPILOTKIT_LICENSE_TOKEN` is set; the
 *    runtime also falls back to that env var on its own (per the Drawer doc).
 *    It is NOT set in this repo, which is what the Drawer route records.
 */
import "server-only";

import { HttpAgent } from "@ag-ui/client";
import {
  CopilotKitIntelligence,
  CopilotRuntime,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";

/** The single agent this runtime advertises (harness id, see header). */
export const THREADS_AGENT_ID = "threads-agent";

/** Harness glue: the same identity headers the root provider sends. */
export function harnessUser(request: Request) {
  return {
    id: request.headers.get("x-user-id") ?? "harness-local",
    name: request.headers.get("x-user-name") ?? "Harness User",
  };
}

// The agent instance; `runAgentInThread` callers clone it per run.
export const assistant = new HttpAgent({
  url: `${AGENT_URL}/${THREADS_AGENT_ID}`,
});

// #region runtime
const intelligence = new CopilotKitIntelligence({
  apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,
});

export const runtime = new CopilotRuntime({
  agents: {
    // DOC DISCREPANCY (README §9): the docs pin `@ag-ui/client@1.0.2`, but
    // @copilotkit/runtime 1.89 types agents against @ag-ui/client 1.0.5.
    // Type-only: runs stream fine at runtime.
    // @ts-expect-error see README §9
    [THREADS_AGENT_ID]: assistant,
  },
  // Without `intelligence` the runtime runs in SSE mode and the thread
  // UI has nothing to list.
  intelligence,
  // Required alongside `intelligence`. Docs: `verifyAppSession(request)` —
  // harness glue: a static single-user demo identity from request headers.
  identifyUser: async (request) => {
    const user = harnessUser(request);
    if (!user.id) throw new Error("Unauthorized");
    return { id: user.id, name: user.name };
  },
  // Each new thread is named from its first user message (the default).
  // generateThreadNames: false,
  ...(process.env.COPILOTKIT_LICENSE_TOKEN
    ? { licenseToken: process.env.COPILOTKIT_LICENSE_TOKEN }
    : {}),
});
// #endregion runtime
