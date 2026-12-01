/**
 * NOT a Copilot Runtime. Harness glue for /backend/self-managed-agents (and
 * the self-managed tab of /backend/message-history).
 *
 * `selfManagedAgents` makes the BROWSER call the agent directly. The doc's
 * sample URL `http://localhost:8000` is cross-origin from the Next app, and the
 * Quickstart's Express agent server sends no CORS headers, so a direct call
 * fails the CORS preflight (verified; see the page's "Doc vs implementation").
 * This route is a same-origin, byte-for-byte pass-through to
 * `${AGENT_URL}/<slug>`, standing in for "an AG-UI backend you own and have
 * already secured". No CopilotKit code runs here.
 */
import { AGENT_URL } from "@/lib/agents";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug = [] } = await params;
  const upstream = await fetch(`${AGENT_URL}/${slug.join("/")}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "text/event-stream",
      ...(req.headers.get("authorization") ? { authorization: req.headers.get("authorization")! } : {}),
    },
    body: await req.text(),
  });
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { "content-type": upstream.headers.get("content-type") ?? "text/event-stream" },
  });
}
