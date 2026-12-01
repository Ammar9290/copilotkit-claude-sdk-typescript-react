// OrderSearch.tsx, VERBATIM from https://docs.copilotkit.ai/claude-sdk-typescript/webmcp#react-frontend-tool
// except the marked harness import: the doc calls `searchOrders` but never defines it.
"use client";

import { useFrontendTool } from "@copilotkit/react-core/v2";
import { z } from "zod";

import { searchOrders } from "./orders"; // harness: doc gap

export function OrderSearch() {
  useFrontendTool({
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
  });

  return null;
}
