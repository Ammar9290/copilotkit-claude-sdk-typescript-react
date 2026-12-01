/**
 * The shared Copilot Runtime.
 *
 * Starts from the Quickstart's "Add the CopilotKit runtime route":
 *   https://docs.copilotkit.ai/claude-sdk-typescript/quickstart#add-the-copilotkit-runtime-route
 * which registers ONE `HttpAgent` named `default` and serves it with
 * `mode: "single-route"` from `app/api/copilotkit/route.ts`.
 *
 * Two deliberate departures, both for the harness, not for the doc:
 *  - Every doc route gets its own agent too (`SHARED_AGENT_IDS`), each reached
 *    at `${AGENT_URL}/<id>`. `default` is exactly the doc's agent.
 *  - It is mounted at `[[...slug]]` in the default multi-route mode — the path
 *    the Quickstart's CLI starter itself uses (`src/app/api/copilotkit/[[...slug]]/route.ts`)
 *    — because the client also calls `/info` and other sub-paths.
 *
 * Intelligence is NOT attached here: a provider opens a thread channel per
 * advertised agent, so the Threads / AG-UI Streams routes use their own
 * runtime that advertises one agent.
 */
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { AGENT_URL, SHARED_AGENT_IDS } from "@/lib/agents";

const runtime = new CopilotRuntime({
  agents: {
    // DOC DISCREPANCY (README §9): the Quickstart pins `@ag-ui/client@1.0.2`,
    // but @copilotkit/runtime 1.89 types agents against its own @ag-ui/client
    // 1.0.5, so the doc's `new HttpAgent()` no longer type-checks here.
    // Type-only: verified at runtime that runs stream fine.
    // @ts-expect-error see above
    default: new HttpAgent({
      url: process.env.AGENT_URL ?? "http://localhost:8000",
    }),
    ...Object.fromEntries(
      SHARED_AGENT_IDS.map((id) => [id, new HttpAgent({ url: `${AGENT_URL}/${id}` })]),
    ),
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
});

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
