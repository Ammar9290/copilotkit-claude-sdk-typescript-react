import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/capture-interactions" />

      <Panel
        title="What it demonstrates"
        actions={<Link href="/intelligence/capture-interactions/demo-chat" className="text-sm text-[var(--accent)] underline">Open demo →</Link>}
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Browser capture through the provider&apos;s <code>learning</code> prop, sent to Intelligence as a Trajectory.
          The demo covers the page&apos;s options: consent-gated capture (<code>learning=&#123;hasConsent&#125;</code>),
          manual start with <code>autoStart: false</code> and the doc&apos;s <code>StartCaptureButton</code>, an outcome
          event from the doc&apos;s <code>ApproveButton</code> (<code>emitTrajectoryEvent(&quot;deal.approved&quot;)</code>),
          a stable <code>data-copilotkit-action</code> name, and <code>onError</code>. Rating buttons should appear on
          chat replies once a Trajectory is running.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Click Approve, then ask: “I just approved deal 41. Summarise what I did.”"]}
            expect={<><code>trajectoryId</code> turns from null to a UUID, <b>approved ×1</b> appears, and finished replies show Good / Bad response thumbs. In manual mode the id stays null until you click <b>Start capture</b>. Unticking consent sets it back to null.</>}
            fail={<>A red <b>last capture error</b> code (for example <code>TRAJECTORIES_NOT_ENABLED</code>) means Intelligence refused capture for this project, and the trajectoryId stays null.</>}
          />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <Callout tone="premium" title="Early access">
          CopilotKit engineers have to enable Trajectories for each project.
        </Callout>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li><b>Observed on this project:</b> <code>onError</code> receives <code>TRAJECTORIES_ENTITLEMENT_UNAVAILABLE</code>, trajectoryId stays null, and no rating thumbs appear. The ApproveButton&apos;s operation still completes, and with no Trajectory running <code>emitTrajectoryEvent</code> is a no-op, as documented.</li>
          <li>Both doc components are verbatim apart from <code>data-testid</code>s. The doc shows <code>data-copilotkit-action=&quot;deal.approve&quot;</code> on a separate snippet; here it is placed on the same Approve button.</li>
          <li>The consent and manual modes are separate doc snippets. The demo switches between them and remounts the provider (<code>key</code>) so each starts clean.</li>
        </ul>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/intelligence/capture-interactions/capture-controls.tsx" },
            { file: "frontend/src/app/intelligence/capture-interactions/demo-chat/page.tsx" },
            { file: "frontend/src/components/intelligence/trajectory-status.tsx" },
            { file: "frontend/src/components/intelligence/intelligence-provider.tsx" },
          ]}
        />
      </Panel>
    </>
  );
}
