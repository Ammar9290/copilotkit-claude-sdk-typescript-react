/**
 * Harness glue: serves a Cloudflare Worker module's `default.fetch(request, env)`
 * from Node via @hono/node-server, because wrangler/workerd are not installed.
 * Usage: tsx cf-worker-local.ts <multi|single|existing>   (PORT env)
 * Not a faithful Workers runtime (no global-scope restrictions are enforced).
 */
import { serve } from "@hono/node-server";

const variant = process.argv[2] ?? "multi";
const PORT = Number(process.env.PORT ?? 4252);

async function main() {
  const mod = (await import(`./cf-worker-${variant}`)) as {
    default: { fetch(request: Request, env: { OPENAI_API_KEY: string }): Promise<Response> };
  };
  const env = { OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? "" };
  serve({ fetch: (request) => mod.default.fetch(request, env), port: PORT }, () => {
    console.log(`Worker (${variant}) at http://localhost:${PORT}/api/copilotkit`);
  });
}
void main();
