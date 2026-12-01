import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, CodeBlock, Panel, TryIt } from "@/components/ui";

const LOCAL_RUNTIME = `const intelligence = new CopilotKitIntelligence({
  apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,
  apiUrl: process.env.INTELLIGENCE_API_URL!,
  wsUrl: process.env.INTELLIGENCE_GATEWAY_WS_URL!,
});`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/trajectories-quickstart" />

      <Panel
        title="What it demonstrates"
        actions={<Link href="/intelligence/trajectories-quickstart/demo-chat" className="text-sm text-[var(--accent)] underline">Open demo →</Link>}
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Step 4 of the quickstart: add the bare <code>learning</code> prop to the existing provider, so capture
          starts on mount. Then click, edit a field, and send a message to link the Thread. The doc runs this
          against a local Intelligence stack. Here it runs against the cloud project.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Click the button, edit the field, then send: “Hi! I just clicked a button and edited a field.”"]}
            expect={<><code>trajectoryId</code> shows a UUID within a few seconds of load, and the Trajectory appears in the project&apos;s Trajectories list with the click on its timeline.</>}
            fail={<>trajectoryId stays null and the console warns with a capture error code. See the reference page for each code.</>}
          />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <Callout tone="premium" title="Not runnable as published on this machine">
          Steps 1–3 (<code>copilotkit local setup</code> / <code>local connect</code>) need macOS with Docker Desktop. This machine is Windows, so the provider points at cloud-hosted Intelligence instead and the <code>apiUrl</code>/<code>wsUrl</code> overrides below are not set. Trajectories are also early access per project.
        </Callout>
        <div className="mt-3">
          <CodeBlock code={LOCAL_RUNTIME} filename="Step 3 runtime, as published (not used here)" language="ts" />
        </div>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li><b>Observed:</b> the console warns <code>Trajectory capture did not start (TRAJECTORIES_ENTITLEMENT_UNAVAILABLE)</code> and trajectoryId stays null. The chat works and the Thread is saved.</li>
          <li>Step 3 pins <code>@copilotkit/react-core@1.79.1</code> / <code>@copilotkit/runtime@1.79.1</code>. The harness is on 1.89.0, and that pin was not installed.</li>
        </ul>
      </Panel>

      <Panel title="Implementation">
        <SourceCode file="frontend/src/app/intelligence/trajectories-quickstart/demo-chat/page.tsx" />
        <div className="mt-4">
          <SourceCodeGroup
            files={[
              { file: "frontend/src/components/intelligence/intelligence-provider.tsx" },
              { file: "frontend/src/components/intelligence/trajectory-status.tsx" },
            ]}
          />
        </div>
      </Panel>
    </>
  );
}
