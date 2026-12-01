/**
 * The Intelligence-mode Copilot Runtime, shared by every Intelligence demo.
 *
 * Built from these doc samples (each region below names its source):
 *  - Quickstart "Connect your runtime" + "Mount the TypeScript handler"
 *    https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/quickstart#connect-your-runtime
 *  - User Memories "Limiting access per request" (`memory.access`)
 *    https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/memories#limiting-access-per-request
 *  - Automatic Learning "Assign Threads from your Runtime" (`getLearningContainerId`)
 *    and "Assign browser activity to a Learning Space" (`getTrajectoryLearningContainerIds`)
 *    https://docs.copilotkit.ai/claude-sdk-typescript/learning
 *  - Skill delivery: the BuiltInAgent with `learnedSkills` (../learned-skills/skills-agent.ts)
 *
 * Kept separate from the shared `/api/copilotkit` (SSE mode) because a
 * provider opens one realtime thread channel per agent an Intelligence runtime
 * advertises — so this one advertises only two agents.
 */
import { HttpAgent } from "@ag-ui/client";
// #region intelligence
import {
  CopilotKitIntelligence,
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";
import { skillsAgent } from "@/app/intelligence/learned-skills/skills-agent";

// Create the Intelligence client with your project API key. Keep this key on the server.
const intelligence = new CopilotKitIntelligence({
  apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,
  // Automatic Learning: send this agent's Threads to a Learning Space.
  // Harness glue: doc's "expense-agent"/"expense-review" → our agent/Space.
  getLearningContainerId: ({ agentId }) =>
    agentId === "intelligence-agent" ? "harness-learning" : undefined,
  // Automatic Learning: assign captured Trajectories to the same Space.
  getTrajectoryLearningContainerIds: ({ trajectoryId, user }) => [
    "harness-learning",
  ],
});
// #endregion intelligence

// Harness glue for the doc's undefined `authenticateApplicationUser`: the doc
// allows "a fixed identity ... only for a local, single-user demo". The demo
// providers send `x-user-id` / `x-user-name`; without them we fall back to a
// fixed local user.
async function authenticateApplicationUser(request: Request) {
  return {
    id: request.headers.get("x-user-id") || "harness-local",
    name: request.headers.get("x-user-name") || "Harness User",
  };
}

// #region runtime
const runtime = new CopilotRuntime({
  // Harness glue: the doc's `agents` variable, inlined.
  agents: {
    // DOC DISCREPANCY (README §9): @ag-ui/client@1.0.2 HttpAgent vs the runtime's
    // own @ag-ui/client 1.0.5 types — type-only, runs fine.
    // @ts-expect-error see README §9
    "intelligence-agent": new HttpAgent({ url: `${AGENT_URL}/intelligence-agent` }),
    "intelligence-skills": skillsAgent,
  },
  // Pass the Intelligence client to the runtime
  intelligence,
  // Identify the user from a verified session or token
  identifyUser: async (request) => {
    const user = await authenticateApplicationUser(request);
    if (!user) throw new Error("Unauthorized");
    return { id: user.id, name: user.name };
  },
  // User Memories: one policy for agent tools AND the browser /memories routes.
  memory: {
    access: ({ user, consumer }) => {
      // Harness glue: the doc's `isFreePlan(user)` branch is dropped (no plan
      // lookup exists here) and the browser grant is read-write on `user`, so
      // the doc's `useMemories().removeMemory` "Forget" button can succeed.
      // The doc's sample makes the client read-only, which would 403 it.
      return consumer === "client"
        ? { user: "read-write", project: "read" }
        : { user: "read-write", project: "read-write" };
    },
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-intelligence", // harness glue (doc: "/api/copilotkit")
});

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
// #endregion runtime
