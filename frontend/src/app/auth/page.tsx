import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/auth"
      what={
        <>
          <p>
            Pick a user. The page mints a demo HS256 JWT for them and mounts the doc&apos;s provider,{" "}
            <code>headers={"{{ Authorization: `Bearer ${userToken}` }}"}</code>, against <code>/api/copilotkit-auth</code>
            : the doc&apos;s <code>onRequest</code> hook (401 without a valid Bearer token), <code>identifyUser</code>{" "}
            (scopes thread routes per user on a non-Intelligence runtime) and the doc&apos;s{" "}
            <code>onBeforeHandler</code> ownership check. The runtime forwards <code>authorization</code> to the agent by
            default; the backend <code>auth-agent</code> decodes it and reports what it saw as shared state, and the model
            is told who it is talking to.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Who am I? Name and role."],
        expect:
          "As Alice: status connected, 'agent received identity: Alice · admin · u-alice', and the reply names Alice the admin. As Bob, reading Alice's thread returns 403. With no token or a tampered token, GET /info returns 401 and the provider cannot connect.",
        fail: "'agent received identity: none' means the header did not reach the agent; a 200 with no token means onRequest is not gating.",
      }}
      sources={[
        { file: "frontend/src/app/api/copilotkit-auth/[[...slug]]/route.ts" },
        { file: "frontend/src/app/auth/jwt.ts" },
        { file: "frontend/src/app/auth/demo-chat/page.tsx", region: "doc-frontend" },
        { file: "backend/src/agents/backend-runtime.ts" },
      ]}
      discrepancies={[
        <>
          The doc&apos;s <code>onRequest</code> sample calls <code>verifyJwt(token)</code> but never rejects when it fails
          — only a missing <code>Bearer</code> prefix returns 401. A tampered token would pass the doc code; a rejection
          was added (marked harness).
        </>,
        <>
          <code>verifyJwt</code>, <code>verifyRequest</code>, <code>userOwnsThread</code> and the token issuance are left
          to the reader; minimal versions are in <code>auth/jwt.ts</code>.
        </>,
        <>
          Tool gating is shown only in Python (<code>def delete_record(…, *, user)</code>) on a TypeScript page.
        </>,
        <>
          Verified (2026-11-20): as Alice the agent received <code>Alice · admin · u-alice</code> from the forwarded{" "}
          <code>Authorization</code> header and the reply named her; <code>GET /threads</code> lists only the
          caller&apos;s threads (<code>identifyUser</code>); Bob reading Alice&apos;s thread → <code>403 Forbidden</code>{" "}
          (<code>onBeforeHandler</code>); no token → <code>401 {'{"error":"unauthorized"}'}</code>.
        </>,
      ]}
    />
  );
}
