"use client";

import { CopilotChat, CopilotKit, useAgent, useCopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { RawFetch } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /auth — https://docs.copilotkit.ai/claude-sdk-typescript/auth (demo)
 *
 * Pick who you are. The page fetches a demo JWT for that user (harness glue)
 * and mounts the doc's frontend sample —
 *   <CopilotKit runtimeUrl=… headers={{ Authorization: `Bearer ${userToken}` }}>
 * — against this page's runtime (`/api/copilotkit-auth`), whose `onRequest`
 * verifies the token. The backend `auth-agent` reports the identity it was
 * forwarded as shared state (`agentSawIdentity`), shown above the chat.
 */
const RUNTIME_URL = "/api/copilotkit-auth";
type Who = "alice" | "bob" | "none" | "tampered";

export default function Page() {
  const [who, setWho] = useState<Who>("alice");
  const [userToken, setUserToken] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setUserToken(null);
    if (who === "none") return;
    fetch(`${RUNTIME_URL}/__harness/token?user=${who === "tampered" ? "alice" : who}`)
      .then((r) => r.json())
      .then(({ token }: { token: string }) => {
        if (!cancelled) setUserToken(who === "tampered" ? `${token.slice(0, -4)}AAAA` : token);
      });
    return () => {
      cancelled = true;
    };
  }, [who]);

  const ready = who === "none" || userToken !== null;

  return (
    <DemoFrame parentPath="/auth" subtitle={`runtime: ${RUNTIME_URL}`}>
      <div className="grid h-full min-h-0 grid-rows-[auto_1fr]">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2 text-xs dark:border-slate-800">
          <span className="text-slate-500">signed in as</span>
          {(["alice", "bob", "none", "tampered"] as Who[]).map((w) => (
            <button
              key={w}
              data-testid={`who-${w}`}
              data-active={who === w}
              onClick={() => setWho(w)}
              className={`rounded-full border px-3 py-1 ${
                who === w ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-slate-300 dark:border-slate-700"
              }`}
            >
              {w === "alice" ? "Alice (admin)" : w === "bob" ? "Bob (viewer)" : w === "none" ? "no token" : "tampered token"}
            </button>
          ))}
        </div>
        {ready && (
          // #region doc-frontend
          <CopilotKit
            key={who}
            runtimeUrl={RUNTIME_URL}
            headers={who === "none" ? {} : { Authorization: `Bearer ${userToken}` }}
            enableInspector={nestedInspectorSetting}
          >
            <Signed who={who} token={userToken} />
          </CopilotKit>
          // #endregion doc-frontend
        )}
      </div>
    </DemoFrame>
  );
}

function Signed({ who, token }: { who: Who; token: string | null }) {
  const { copilotkit } = useCopilotKit();
  const [status, setStatus] = useState(String(copilotkit.runtimeConnectionStatus));
  useEffect(() => {
    const t = setInterval(() => setStatus(String(copilotkit.runtimeConnectionStatus)), 500);
    return () => clearInterval(t);
  }, [copilotkit]);
  const auth: RequestInit = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

  return (
    <div className="grid h-full min-h-0 lg:grid-cols-[1fr_24rem]">
      <div className="flex min-h-0 flex-col">
        <p className="border-b border-slate-200 px-3 py-1.5 text-xs dark:border-slate-800">
          runtime connection: <b data-testid="runtime-status">{status}</b>
        </p>
        {status === "connected" ? (
          <AgentView />
        ) : (
          <p className="p-6 text-sm text-slate-500" data-testid="not-connected">
            {who === "none" || who === "tampered"
              ? "The runtime's onRequest hook rejected discovery — see GET /info on the right (expect 401)."
              : "connecting…"}
          </p>
        )}
      </div>
      <aside className="space-y-3 overflow-auto border-l border-slate-200 p-3 text-xs dark:border-slate-800">
        <RawFetch testId="auth-info" url={`${RUNTIME_URL}/info`} init={auth} label="GET /info with this token" />
        <RawFetch
          testId="auth-threads"
          url={`${RUNTIME_URL}/threads`}
          init={auth}
          label="GET /threads (identifyUser scopes it)"
        />
        <CrossUser token={token} />
      </aside>
    </div>
  );
}

function AgentView() {
  const { agent } = useAgent();
  const saw = (agent.state as { agentSawIdentity?: { name: string; role: string; sub: string } | null })
    ?.agentSawIdentity;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="px-3 py-1.5 text-xs" data-testid="agent-saw">
        agent received identity:{" "}
        <b data-testid="agent-saw-name">{saw === undefined ? "— (send a message)" : saw ? `${saw.name} · ${saw.role} · ${saw.sub}` : "none"}</b>
      </p>
      <CopilotChat className="min-h-0 flex-1" />
    </div>
  );
}

/** Thread authorization: read the OTHER user's last thread with my token → expect 403. */
function CrossUser({ token }: { token: string | null }) {
  const { agent } = useAgent();
  const [foreign, setForeign] = useState("");
  useEffect(() => {
    try {
      const mine = agent.threadId;
      const k = "auth-demo-last-thread";
      const prev = localStorage.getItem(k);
      if (prev && !prev.endsWith(`|${token?.slice(-12)}`)) setForeign(prev.split("|")[0]);
      if (mine && agent.messages.length) localStorage.setItem(k, `${mine}|${token?.slice(-12)}`);
    } catch {}
  }, [agent.threadId, agent.messages.length, token]);
  return (
    <div className="space-y-1">
      <p className="text-slate-500">
        Thread ownership (<code>onBeforeHandler</code>): chat as Alice, switch to Bob, then read Alice&apos;s
        thread with Bob&apos;s token.
      </p>
      <input
        data-testid="foreign-thread"
        value={foreign}
        onChange={(e) => setForeign(e.target.value)}
        placeholder="another user's threadId"
        className="w-full rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-900"
      />
      {foreign && (
        <RawFetch
          testId="auth-foreign"
          url={`${RUNTIME_URL}/threads/${foreign}/messages`}
          init={token ? { headers: { Authorization: `Bearer ${token}` } } : {}}
          label="GET /threads/:id/messages (expect 403)"
        />
      )}
    </div>
  );
}
