/**
 * Harness glue for /backend/custom-agent's "Custom" tab: a stand-in for the
 * doc's `https://your-llm-api.com/chat` — a plain-text streaming "LLM" that
 * echoes the last user message in a few chunks. Not a CopilotKit route.
 */
export async function POST(req: Request) {
  const { messages } = (await req.json()) as { messages: { role: string; content?: unknown }[] };
  const last = [...messages].reverse().find((m) => m.role === "user");
  const text = `Mock LLM streamed this reply to: "${typeof last?.content === "string" ? last.content : ""}"`;
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(c) {
      for (const word of text.split(/(?<= )/)) {
        c.enqueue(enc.encode(word));
        await new Promise((r) => setTimeout(r, 40));
      }
      c.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
