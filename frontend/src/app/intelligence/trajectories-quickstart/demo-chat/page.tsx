"use client";

/**
 * Trajectories quickstart, step 4 "Record a Trajectory": add `learning` to the
 * existing provider. https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories-quickstart#4-record-a-trajectory
 *
 * Harness deviation: steps 1–3 install a local Intelligence stack with
 * `copilotkit local setup`, which the doc limits to macOS + Docker Desktop.
 * This machine is Windows, so the provider points at the cloud-hosted
 * Intelligence runtime instead (same client, no apiUrl/wsUrl overrides).
 */
import { CopilotChat } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import { IntelligenceProvider } from "@/components/intelligence/intelligence-provider";
import { TrajectoryStatus } from "@/components/intelligence/trajectory-status";

export default function Page() {
  return (
    <DemoFrame parentPath="/intelligence/trajectories-quickstart" subtitle="<CopilotKitProvider learning> against cloud Intelligence">
      {/* doc: <CopilotKitProvider runtimeUrl="/api/copilotkit" learning> */}
      <IntelligenceProvider learning>
        <div className="flex h-full flex-col gap-2 p-3">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <TrajectoryStatus />
            <button type="button" data-testid="sample-click" className="rounded border px-3 py-1">
              Click me (a click event)
            </button>
            <input name="title" placeholder="Edit me (an input event)" className="rounded border px-2 py-1" />
          </div>
          <div className="min-h-0 flex-1">
            <CopilotChat agentId="intelligence-agent" className="h-full" />
          </div>
        </div>
      </IntelligenceProvider>
    </DemoFrame>
  );
}
