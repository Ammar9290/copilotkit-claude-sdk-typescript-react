/**
 * Intelligence-mode runtime for the Threads / AG-UI Streams routes.
 *
 * The handler is the Intelligence quickstart's "Mount the TypeScript handler"
 * sample, with `basePath` changed to this route's path:
 *   https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/quickstart#mount-the-typescript-handler
 * The runtime itself (Intelligence client, identifyUser, one agent) lives in
 * `components/threads-streams/threads-runtime.ts` so the server-side-runs demo
 * can pass the same runtime to `runAgentInThread`.
 */
import { createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";

import { runtime } from "@/components/threads-streams/threads-runtime";

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-threads",
});

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
