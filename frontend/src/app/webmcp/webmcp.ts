// webmcp.ts, VERBATIM from https://docs.copilotkit.ai/claude-sdk-typescript/webmcp#webmcp-only-with-no-agent
// except the marked harness import (`searchOrders` is a doc gap). Loaded on demand by the demo.
import { CopilotKitCore } from "@copilotkit/core";
import { z } from "zod";

import { searchOrders } from "./orders"; // harness: doc gap
export const copilotkit = new CopilotKitCore({
  tools: [
    {
      name: "searchOrders",
      description: "Search the signed-in user's orders by status",
      parameters: z.object({
        status: z.enum(["open", "shipped", "delivered"]),
      }),
      handler: async ({ status }) => {
        const orders = await searchOrders(status);
        return JSON.stringify(orders);
      },
      webmcp: {
        annotations: {
          readOnlyHint: true,
        },
      },
    },
  ],
});
