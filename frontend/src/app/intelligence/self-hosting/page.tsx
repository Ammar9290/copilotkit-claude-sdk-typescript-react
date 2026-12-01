import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/self-hosting"
      about={<><p>Installing Intelligence on your own Kubernetes cluster with the <code>intelligence</code> Helm chart (<code>app-api</code> on 4201, <code>app-frontend</code> on 8080, optional <code>realtime-gateway</code> on 4401, plus a migrations Job). You bring Postgres, Redis, an OIDC provider and a secrets strategy (External Secrets Operator, plain Secrets, or chart-managed). The runtime then points <code>CopilotKitIntelligence</code> at your deployment with <code>apiUrl</code> and <code>wsUrl</code>.</p></>}
      premium={<>Needs a Team Self-hosted or Enterprise license and a Kubernetes cluster. Not testable locally.</>}
      samples={[
        { filename: "Terminal", language: "bash", code: "helm upgrade --install copilot-intelligence \\\n  oci://ghcr.io/copilotkit/charts/intelligence \\\n  --version <chart-version> \\\n  -f my-values.yaml \\\n  -n copilot-intelligence \\\n  --create-namespace \\\n  --wait \\\n  --timeout 10m" },
        { filename: "my-values.yaml (Path C: chart-managed secrets)", language: "yaml", code: "selfHostedSecrets:\n  enabled: true\n  db:\n    url: \"postgresql://user:pass@host:5432/intelligence\"\n  redis:\n    url: \"rediss://:password@host:6379\"\n  auth:\n    # Auto-generated when left empty.\n    secret: \"\"\n    clientId: \"<OIDC client id>\"\n    clientSecret: \"<OIDC client secret>\"\n  realtimeGateway:\n    # Auto-generated when left empty.\n    runnerAuthSecret: \"\"\n    secretKeyBase: \"\"\n  beam:\n    # Auto-generated when left empty.\n    releaseCookie: \"\"" },
        { filename: "Runtime (from the Intelligence quickstart)", language: "ts", code: "const intelligence = new CopilotKitIntelligence({\n  apiUrl: \"https://api.intelligence.internal\",\n  wsUrl: \"wss://realtime.intelligence.internal\",\n  apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,\n});" },
      ]}
      discrepancies={[
        <>Not executed. On the runtime side it is a two-field change to the same <code>CopilotKitIntelligence</code> the harness already uses; <code>apiUrl</code> and <code>wsUrl</code> exist in the 1.89 config type.</>,
      ]}
    />
  );
}
