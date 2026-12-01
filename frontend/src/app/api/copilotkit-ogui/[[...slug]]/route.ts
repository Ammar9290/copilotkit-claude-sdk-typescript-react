/**
 * Dedicated runtime for /generative-ui/open-generative-ui, at the basePath the
 * doc's demo pages point at (`runtimeUrl="/api/copilotkit-ogui"`).
 *
 * The `runtime: new CopilotRuntime({...})` fragment is the doc's
 * `src/app/api/copilotkit-ogui/route.ts` sample verbatim (the doc shows it as
 * a property inside an unpublished object; here it is a plain const). The doc
 * never shows how `agents` is built, so `agents` is harness glue: one
 * `HttpAgent` per doc agent id on the Claude Agent SDK server.
 *
 * Separate from the shared /api/copilotkit because the shared runtime does
 * not set `openGenerativeUI` (its /info reports `openGenerativeUIEnabled: false`).
 */
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { AGENT_URL } from "@/lib/agents";

// HARNESS GLUE — the doc's `agents` is never defined on the page.
const agents = {
  "open-gen-ui": new HttpAgent({ url: `${AGENT_URL}/open-gen-ui` }),
  "open-gen-ui-advanced": new HttpAgent({ url: `${AGENT_URL}/open-gen-ui-advanced` }),
};

const runtime =
  // #region doc
      new CopilotRuntime({
        // @ts-ignore -- see main route.ts
        agents,
        openGenerativeUI: {
          agents: ["open-gen-ui", "open-gen-ui-advanced"],
        },
      });
// #endregion doc

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-ogui",
});

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
