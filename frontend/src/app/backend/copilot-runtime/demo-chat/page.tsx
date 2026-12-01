"use client";

import { CopilotChat, CopilotKit, useAgent } from "@copilotkit/react-core/v2";

import { ErrorCatcher, RawFetch, Tabs } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /backend/copilot-runtime —
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/copilot-runtime
 *
 * One nested provider pointed at this page's own runtime
 * (`/api/copilotkit-copilot-runtime`, see its route.ts). The doc's step 2 is
 * `<CopilotKit runtimeUrl="/api/copilotkit">`; only the URL differs.
 *
 * The `headers` are harness glue for "Forwarding request headers to your
 * agent": one header per rule in the doc's denylist / policy, so the
 * header-echo tab can show which survived the hop to the agent.
 */
const RUNTIME_URL = "/api/copilotkit-copilot-runtime";

const SENT_HEADERS: Record<string, string> = {
  Authorization: "Bearer browser-token", // server-configured header must win
  "x-tenant-id": "tenant-42", // custom app header: forwards
  "x-user-id": "user-7", // forwards
  "x-request-id": "req-123", // stripped since the upgrade note
  "x-internal-debug": "1", // our `deny`
  "x-acme-trace": "abc", // our `denyPrefixes`
  "x-forwarded-for": "203.0.113.9", // default denylist: proxy
  "x-vercel-id": "iad1::xyz", // default denylist: platform
  "x-copilotcloud-public-api-key": "ck_pub_fake", // default denylist: CopilotKit
};

/** What the doc says the agent should receive for each sent header. */
const EXPECTED: Record<string, string | null> = {
  authorization: "Bearer <service-token>",
  "x-tenant-id": "tenant-42",
  "x-user-id": "user-7",
  "x-request-id": null,
  "x-internal-debug": null,
  "x-acme-trace": null,
  "x-forwarded-for": null,
  "x-vercel-id": null,
  "x-copilotcloud-public-api-key": null,
};

export default function Page() {
  return (
    <DemoFrame parentPath="/backend/copilot-runtime" subtitle={`runtime: ${RUNTIME_URL}`}>
      {/* #region provider */}
      <CopilotKit
        runtimeUrl={RUNTIME_URL}
        headers={SENT_HEADERS}
        enableInspector={nestedInspectorSetting}
      >
        <Tabs
          tabs={[
            { id: "default", label: "default (BuiltInAgent)", render: () => <CopilotChat className="h-full" /> },
            {
              id: "my-agent",
              label: "my_agent (HttpAgent → Claude)",
              render: () => <CopilotChat agentId="my_agent" className="h-full" />,
            },
            { id: "headers", label: "Header forwarding", render: () => <HeaderForwarding /> },
            { id: "names", label: "Which name routes", render: () => <Names /> },
          ]}
        />
      </CopilotKit>
      {/* #endregion provider */}
    </DemoFrame>
  );
}

function HeaderForwarding() {
  const { agent } = useAgent({ agentId: "header-echo" });
  const last = [...agent.messages].reverse().find((m) => m.role === "assistant");
  const text = typeof last?.content === "string" ? last.content : "";
  let received: Record<string, string> | null = null;
  if (text.startsWith("HEADERS_RECEIVED ")) {
    try {
      received = JSON.parse(text.slice("HEADERS_RECEIVED ".length));
    } catch {}
  }
  return (
    <div className="grid h-full min-h-0 lg:grid-cols-2">
      <CopilotChat agentId="header-echo" className="h-full min-h-0" />
      <div className="overflow-auto border-l border-slate-200 p-4 text-xs dark:border-slate-800">
        <p className="mb-2 text-slate-500">
          Send any message. The probe agent replies with the headers it received; each row compares
          that with what the doc says should happen.
        </p>
        <table className="w-full" data-testid="header-table">
          <thead>
            <tr className="text-left text-slate-500">
              <th>header</th>
              <th>doc expects at agent</th>
              <th>agent got</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {Object.entries(EXPECTED).map(([name, want]) => {
              const got = received ? (received[name] ?? null) : undefined;
              const ok = received ? got === want : undefined;
              return (
                <tr
                  key={name}
                  data-testid={`header-${name}`}
                  data-ok={ok === undefined ? "pending" : String(ok)}
                  className="border-t border-slate-100 font-mono dark:border-slate-800"
                >
                  <td className="py-1">{name}</td>
                  <td>{want ?? "stripped"}</td>
                  <td>{got === undefined ? "…" : (got ?? "stripped")}</td>
                  <td>{ok === undefined ? "" : ok ? "✓" : "✗"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Names() {
  return (
    <div className="grid h-full min-h-0 gap-4 overflow-auto p-4 text-xs lg:grid-cols-2">
      <div className="space-y-2">
        <p className="text-slate-500">
          <code>GET {"{runtimeUrl}"}/info</code> lists the agents map keys — the only names the
          frontend may ask for.
        </p>
        <RawFetch url={`${RUNTIME_URL}/info`} testId="info" />
      </div>
      <div className="space-y-2">
        <p className="text-slate-500">
          <code>useAgent({"{ agentId: \"my-agent\" }"})</code> — a name the runtime did not register
          (the key is <code>my_agent</code>). The doc says this throws{" "}
          <code>useAgent: Agent &apos;&lt;name&gt;&apos; not found after runtime sync</code>.
        </p>
        <ErrorCatcher>
          <UnknownAgent />
        </ErrorCatcher>
      </div>
    </div>
  );
}

function UnknownAgent() {
  const { agent } = useAgent({ agentId: "my-agent" });
  return (
    <p data-testid="unknown-agent-resolved" className="text-amber-700">
      resolved without throwing (agentId={agent.agentId ?? "?"}) — waiting for runtime sync…
    </p>
  );
}
