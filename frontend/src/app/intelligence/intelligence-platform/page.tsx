import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/intelligence-platform"
      about={<><p>The architecture map. A CopilotKit app has three layers: the frontend SDK, the runtime on your server (which bridges to the agent over AG-UI), and Intelligence (which stores threads, serves the project APIs and runs the web app). Data is scoped by organization, then project, then the user that <code>identifyUser</code> returns. Realtime sync pushes thread metadata to every client over the <code>wsUrl</code> socket.</p><p>Cloud-hosted and self-hosted expose the same app contract. Only who operates the service changes.</p></>}
      premium={<>Explainer only. The runtime it describes is the one the Quickstart demo runs against the cloud project. The self-hosted half needs a Team Self-hosted or Enterprise plan.</>}
      files={["frontend/src/app/api/copilotkit-intelligence/[[...slug]]/route.ts"]}
      discrepancies={[
        <>The page lists three error cases (wrong URL or key, an empty thread list after the user id changes, missing realtime updates from a mismatched <code>wsUrl</code>). The second one applies here: the demo user id comes from <code>x-user-id</code>, so changing <code>NEXT_PUBLIC_DEMO_USER_ID</code> hides earlier threads.</>,
      ]}
      related={[{"href": "/intelligence/quickstart", "label": "Quickstart"}]}
    />
  );
}
