import { Notes } from "@/components/backend-runtime/notes";
import { CodeBlock, KeyValue, Panel } from "@/components/ui";

const NOT_RUN = `# Not runnable in this harness (no package / runtime installed):
#   Deno (multi, single, existing)          → no \`deno\` binary
#   Elysia (multi, single, existing)        → \`elysia\` not installed
#   React Router framework mode (2 tabs)    → \`react-router\` not installed
#   TanStack Start (2 tabs)                 → \`@tanstack/react-start\` not installed
#   Cloudflare Workers single / existing    → files kept; only "multi" is served (via cf-worker-local.ts)`;

export default function Page() {
  return (
    <Notes
      path="/runtime-server-adapter"
      what={
        <>
          <p>
            Each server sample from the doc is a file in <code>runtime-server-adapter/servers/</code>, verbatim except
            for the port. Opening the demo asks a harness launcher route to start all of them as real processes —
            Bun via <code>bun</code>, Node HTTP / Express / Hono via <code>tsx</code>, and the Cloudflare Worker module
            behind a small Node shim — on ports 4240–4252. Pick a server and the chat connects to it directly,
            cross-origin, with the doc&apos;s <code>{'<CopilotKit runtimeUrl="http://localhost:<port>/api/copilotkit">'}</code>
            . The two Next.js App Router samples are real routes in this app.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Reply with exactly: express ok"],
        expect:
          "Every server in the list shows a green dot (it answered /info, or the single-route info envelope). For each one you select, the provider reports 'connected' and the reply arrives from BuiltInAgent (openai/gpt-6-luna).",
        fail: "A red dot shows the process log tail (port in use, missing package). 'error' in the provider status for a cross-origin server means CORS or the route mode did not match.",
      }}
      sources={[
        { file: "frontend/src/app/runtime-server-adapter/servers/bun-multi.ts" },
        { file: "frontend/src/app/runtime-server-adapter/servers/node-existing.ts" },
        { file: "frontend/src/app/runtime-server-adapter/servers/express-multi.ts" },
        { file: "frontend/src/app/runtime-server-adapter/servers/hono-single.ts" },
        { file: "frontend/src/app/runtime-server-adapter/servers/cf-worker-multi.ts" },
        { file: "frontend/src/app/runtime-server-adapter/servers/cf-worker-local.ts" },
        { file: "frontend/src/app/api/copilotkit-runtime-server-adapter-next/[...path]/route.ts" },
        { file: "frontend/src/app/api/copilotkit-runtime-server-adapter-next-single/[[...slug]]/route.ts" },
        { file: "frontend/src/app/api/copilotkit-runtime-server-adapter/[[...slug]]/route.ts" },
        { file: "frontend/src/app/runtime-server-adapter/demo-chat/page.tsx", region: "doc-frontend" },
      ]}
      discrepancies={[
        <>
          <b>The Next.js single-route sample does not connect with the doc&apos;s frontend</b> (no{" "}
          <code>useSingleEndpoint</code>): the provider&apos;s transport probe sends <code>GET …/info</code>, the route
          exports only <code>POST</code>, Next answers <code>405 Method Not Allowed</code>, and the chat never becomes
          usable. The Bun/Node/Express/Hono single-route servers DO auto-detect and connect (verified) — their unmatched
          GET reaches the CopilotKit handler, whose 404 the client understands. The doc&apos;s &quot;Match the prop to the
          mode&quot; callout says omitting the prop is safe.
        </>,
        <>
          Next.js single-route tab: the file is titled <code>app/api/copilotkit/[[...slug]]/route.ts</code> while its
          own comment and callout say no catch-all is needed (<code>route.ts</code>). Both work; kept at the doc&apos;s
          filename.
        </>,
        <>
          Next.js multi-route tab uses <code>[...path]</code> (required catch-all), while the Copilot Runtime and
          Quickstart pages use <code>[[...slug]]</code>.
        </>,
        <>
          The Hono multi-route sample passes no <code>cors</code> option, so it relies on the adapter&apos;s default; the
          browser connection from :3000 works (verified), matching the endpoints page&apos;s &quot;permissive CORS by
          default&quot;.
        </>,
        <>
          The Bun samples need <code>@types/bun</code> for <code>Bun.serve</code> to type-check (not mentioned); a
          one-line shim is used.
        </>,
      ]}
    >
      <Panel title="Ports">
        <KeyValue
          rows={[
            ["4240–4242", "Bun · multi / single / existing"],
            ["4243–4245", "Node HTTP · multi / single / existing"],
            ["4246–4248", "Express · multi / single / existing"],
            ["4249–4251", "Hono · multi / single / existing"],
            ["4252", "Cloudflare Worker (multi) via cf-worker-local.ts"],
          ]}
        />
        <div className="mt-3">
          <CodeBlock code={NOT_RUN} language="bash" />
        </div>
      </Panel>
    </Notes>
  );
}
