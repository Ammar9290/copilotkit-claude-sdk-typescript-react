import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/managed-intelligence-platform"
      about={<><p>The cloud-hosted setup: sign in at intelligence.copilotkit.ai, create or pick an organization and project, and get a project API key, either from the API Keys page or by running <code>npx copilotkit@latest project select</code>, which writes <code>CPK_INTELLIGENCE_API_KEY</code> to <code>.env</code>. The project&apos;s web app then shows Threads, Channels, User Memories, Product Analytics and Automatic Learning for that project.</p><p>This harness&apos;s key came from this flow and lives in <code>frontend/.env.local</code>.</p></>}
      premium={<>Needs a CopilotKit account. Sign-in and the web app are browser flows outside this app. The resulting key is exercised on every live Intelligence route.</>}
      samples={[
        { filename: "Terminal", language: "bash", code: "npx copilotkit@latest login\nnpx copilotkit@latest project select" },
      ]}
      discrepancies={[
        <>Cloud-hosted setup issues no <code>COPILOTKIT_LICENSE_TOKEN</code>. The harness has none, and <code>/info</code> still reports <code>licenseStatus: valid</code> on the Intelligence runtime.</>,
      ]}
      related={[{"href": "/intelligence/quickstart", "label": "Quickstart"}]}
    />
  );
}
