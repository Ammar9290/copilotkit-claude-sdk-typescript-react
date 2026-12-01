/**
 * Runtime for /auth — https://docs.copilotkit.ai/claude-sdk-typescript/auth
 *
 * The doc's "Backend" route (onRequest verifies the Bearer token, 401
 * otherwise) combined with its "Thread authorization" pieces: `identifyUser`
 * on a non-Intelligence runtime (the in-memory runner then scopes thread routes
 * per user) and the `onBeforeHandler` ownership check.
 *
 * Harness glue: `myAgent` is an HttpAgent to the backend's `auth-agent`, which
 * reads the forwarded Authorization header (the runtime forwards
 * `authorization` by default); `verifyJwt` / `verifyRequest` /
 * `userOwnsThread` live in ../../../auth/jwt.ts; `basePath`; and a
 * `__harness/token?user=` path (handled BEFORE the runtime, so not gated)
 * that mints demo tokens.
 */
import type { NextRequest } from "next/server";
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { DEMO_USERS, mintJwt, userOwnsThread, verifyJwt, verifyRequest } from "@/app/auth/jwt";
import { AGENT_URL } from "@/lib/agents";

const myAgent = new HttpAgent({ url: `${AGENT_URL}/auth-agent` });

// #region doc
const runtime = new CopilotRuntime({
  // @ts-expect-error see README §9 (HttpAgent from @ag-ui/client 1.0.2 vs runtime's 1.0.5)
  agents: { default: myAgent },
  // "CopilotRuntime without intelligence, with identifyUser" row of the doc's table
  identifyUser: async (request) => {
    const user = await verifyRequest(request);
    if (!user) throw new Error("Unauthorized"); // Backstop; onRequest already sent 401.
    return { id: user.sub, name: user.name };
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-auth",
  hooks: {
    onRequest: ({ request }) => {
      const authHeader = request.headers.get("authorization");
      if (!authHeader?.startsWith("Bearer ")) {
        throw new Response(
          JSON.stringify({ error: "unauthorized" }),
          { status: 401, headers: { "content-type": "application/json" } },
        );
      }
      const token = authHeader.slice("Bearer ".length);
      const user = verifyJwt(token); // your validation
      // attach user to request-scoped context here
      if (!user) {
        // harness: the doc's sample verifies but never rejects an INVALID token
        throw new Response(JSON.stringify({ error: "invalid token" }), {
          status: 401,
          headers: { "content-type": "application/json" },
        });
      }
    },

    onBeforeHandler: async ({ request, route }) => {
      const user = (await verifyRequest(request))!;

      // Routes that name a thread directly.
      if ("threadId" in route) {
        if (!(await userOwnsThread(user.sub, route.threadId))) {
          throw new Response("Forbidden", { status: 403 });
        }
        return;
      }

      // agent/run and agent/connect carry the thread in the body instead.
      if (route.method === "agent/run" || route.method === "agent/connect") {
        // Clone: the handler still needs to read the original body.
        const { threadId } = await request.clone().json();
        if (threadId && !(await userOwnsThread(user.sub, threadId))) {
          throw new Response("Forbidden", { status: 403 });
        }
      }
    },
  },
});
// #endregion doc

/** Harness: mint a demo token. Not part of the runtime, not gated. */
function harnessToken(req: NextRequest): Response {
  const who = req.nextUrl.searchParams.get("user") ?? "";
  const user = DEMO_USERS[who];
  return user ? Response.json({ token: mintJwt(user), user }) : Response.json({ error: "unknown user" }, { status: 404 });
}

const route = (req: NextRequest) =>
  req.nextUrl.pathname.endsWith("/__harness/token") ? harnessToken(req) : handler(req);

export const POST = (req: NextRequest) => route(req);
export const GET = (req: NextRequest) => route(req);
export const PATCH = (req: NextRequest) => route(req);
export const DELETE = (req: NextRequest) => route(req);
