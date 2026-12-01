/**
 * The endpoint the standalone collector's `httpSink` posts to. The doc says
 * "You host the endpoint that receives the events" but prints none, so this
 * is harness glue: it keeps the last 50 batches in memory and lets the demo
 * read them back with GET.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/standalone-collector
 */
type Batch = { trajectoryId: string; events: unknown[]; dropped: number };

const store = globalThis as unknown as { __learningBatches?: { receivedAt: number; batch: Batch }[] };
const batches = (store.__learningBatches ??= []);

export async function POST(request: Request) {
  const batch = (await request.json()) as Batch;
  batches.push({ receivedAt: Date.now(), batch });
  if (batches.length > 50) batches.splice(0, batches.length - 50);
  return new Response(null, { status: 204 });
}

export async function GET() {
  return Response.json({ batches });
}

export async function DELETE() {
  batches.length = 0;
  return new Response(null, { status: 204 });
}
