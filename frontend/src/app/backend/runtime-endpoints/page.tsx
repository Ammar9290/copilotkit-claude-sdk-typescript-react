import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/backend/runtime-endpoints"
      what={
        <>
          <p>
            Every route in the doc&apos;s tables as a button: <code>/info</code>, <code>/inspector-metadata</code>,{" "}
            <code>/agent/:id/run</code> (streamed), <code>/connect</code>, <code>/stop/:threadId</code> (valid and invalid
            body), the thread routes, <code>/threads/clear</code>, <code>/transcribe</code>, an unknown agent, and the
            single-route envelope. Multi-route calls go to the shared runtime (<code>/api/copilotkit</code>);
            single-route calls to <code>/api/copilotkit-runtime-endpoints</code> (<code>mode: &quot;single-route&quot;</code>,
            POST only). Each result shows the raw status, key headers and body next to what the doc says.
          </p>
          <p>
            &quot;Provider / handler pairs&quot; mounts one tiny provider per <code>useSingleEndpoint</code> value against
            each handler mode and shows its live connection status.
          </p>
        </>
      }
      tryIt={{
        prompts: ["GET /info", "POST /agent/default/run", "GET /threads/:id/messages (same threadId)"],
        expect:
          "Each probe's status matches the 'doc says' line: run streams SSE then the thread routes return that run's messages/events; /threads and /threads/clear 403; unknown agent 404 with the doc's JSON; single-route info 200. The pair rows match their doc column.",
        fail: "Any status that differs from the 'doc says' line — recorded below.",
      }}
      sources={[
        { file: "frontend/src/app/backend/runtime-endpoints/demo-chat/page.tsx" },
        { file: "frontend/src/app/api/copilotkit-runtime-endpoints/route.ts" },
        { file: "frontend/src/app/api/copilotkit/[[...slug]]/route.ts" },
      ]}
      discrepancies={[
        <>
          <b>Auto-detected transport does not reach a single-route runtime.</b> A provider with{" "}
          <code>useSingleEndpoint</code> omitted, pointed at the doc&apos;s single-route mount (one exact path,{" "}
          <code>POST</code> only), stays <code>connecting</code> indefinitely — the doc says it &quot;probes the
          Runtime and matches whichever mode it serves&quot;. Only <code>useSingleEndpoint</code> (true) connects. (The
          probe&apos;s <code>GET /info</code> hits Next&apos;s own HTML 404 for the unmounted subpath, not the runtime. Standalone Hono/Express/Node/Bun single-route servers do auto-detect — see Deploy to any runtime.)
        </>,
        <>
          <code>useSingleEndpoint={"{false}"}</code> against single-route also stays <code>connecting</code> rather
          than surfacing the 404 the doc describes. <code>{"{true}"}</code> against multi-route fails as documented, with
          the runtime&apos;s explanatory 404 body (&quot;Received a single-route request envelope … mounted in multi-route
          mode&quot;).
        </>,
        <>
          <code>POST /transcribe</code> without a transcription service returns <code>503</code>{" "}
          <code>{'{"error":"service_not_configured"}'}</code> (the doc does not document this status).
        </>,
        <>
          <code>POST /agent/:id/stop/:threadId</code> on an idle thread answers <code>200</code>{" "}
          <code>{'{"stopped":false,"message":"No active run for thread …"}'}</code>; a bogus body key answers{" "}
          <code>400 {'{"error":"Invalid stop request"}'}</code> as documented.
        </>,
        <>
          Everything else matched the doc exactly (verified 2026-11-20): <code>/info</code> 200;{" "}
          <code>/inspector-metadata</code> 204 with <code>Cache-Control: no-store, private</code>; run → SSE; connect
          replays the run; thread messages/events/state 200; <code>/threads</code> and <code>/threads/clear</code> 403{" "}
          <code>thread_access_not_configured</code>; unknown agent 404 with the doc&apos;s exact JSON; single-route{" "}
          <code>info</code> and <code>agent/run</code> envelopes 200.
        </>,
      ]}
    />
  );
}
