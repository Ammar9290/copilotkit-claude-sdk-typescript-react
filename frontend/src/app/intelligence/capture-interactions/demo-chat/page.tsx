"use client";

/**
 * Capture interactions — the `learning` provider prop in its documented forms.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/capture-interactions
 *
 *  - "consent" mode: `learning={hasConsent}` style — on/off follows a checkbox
 *    (with the doc's `onError` object form so error codes are visible).
 *  - "manual" mode: `learning={{ autoStart: false }}` + the doc's
 *    StartCaptureButton (`copilotkit.startTrajectory()`).
 * Both render the doc's ApproveButton (emitTrajectoryEvent "deal.approved")
 * and a CopilotChat, where rating buttons appear once a Trajectory runs.
 *
 * Harness glue: the mode switch remounts the provider (key) so each mode
 * starts clean; TrajectoryStatus shows the live trajectoryId.
 */
import { CopilotChat } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { IntelligenceProvider } from "@/components/intelligence/intelligence-provider";
import { TrajectoryStatus } from "@/components/intelligence/trajectory-status";

import { ApproveButton, StartCaptureButton } from "../capture-controls";

export default function Page() {
  const [mode, setMode] = useState<"consent" | "manual">("consent");
  const [hasConsent, setHasConsent] = useState(true);
  const [lastError, setLastError] = useState<string | null>(null);
  const [approved, setApproved] = useState(0);

  // Harness glue: the app operation the doc's ApproveButton awaits.
  const approveDeal = async (_id: string) => {
    await new Promise((r) => setTimeout(r, 200));
    setApproved((n) => n + 1);
  };

  const onError = ({ code }: { code: string }) => {
    console.warn("Trajectory capture:", code);
    setLastError(code);
  };

  const learning =
    mode === "consent"
      ? hasConsent && { onError }
      : { autoStart: false, onError };

  return (
    <DemoFrame parentPath="/intelligence/capture-interactions" subtitle="learning prop · startTrajectory · emitTrajectoryEvent">
      <IntelligenceProvider key={mode} learning={learning}>
        <div className="grid h-full grid-cols-1 md:grid-cols-[22rem_minmax(0,1fr)]">
          <aside className="space-y-4 overflow-auto border-r border-slate-200 p-4 text-sm dark:border-slate-800 [&_button]:rounded [&_button]:border [&_button]:px-3 [&_button]:py-1">
            <div className="flex gap-2">
              <button type="button" data-testid="mode-consent" onClick={() => setMode("consent")} className={mode === "consent" ? "bg-slate-800 text-white" : ""}>
                consent
              </button>
              <button type="button" data-testid="mode-manual" onClick={() => setMode("manual")} className={mode === "manual" ? "bg-slate-800 text-white" : ""}>
                autoStart: false
              </button>
            </div>
            {mode === "consent" ? (
              <label className="flex items-center gap-2">
                <input type="checkbox" data-testid="consent" checked={hasConsent} onChange={(e) => setHasConsent(e.target.checked)} />
                I allow capture (<code>learning=&#123;hasConsent&#125;</code>)
              </label>
            ) : (
              <StartCaptureButton />
            )}
            <TrajectoryStatus lastError={lastError} />
            <div className="rounded border border-slate-200 p-3 dark:border-slate-800">
              <p className="mb-2 font-medium">Deal #41 · $12,000</p>
              <ApproveButton dealId="41" approveDeal={approveDeal} />
              {approved > 0 && <span data-testid="approved" className="ml-2 text-emerald-600">approved ×{approved}</span>}
            </div>
            <label className="block">
              <span className="text-xs text-slate-500">Greeting (an input event)</span>
              <input name="greeting" className="mt-1 block w-full rounded border px-2 py-1" />
            </label>
          </aside>
          <div className="min-h-0">
            <CopilotChat agentId="intelligence-agent" className="h-full" />
          </div>
        </div>
      </IntelligenceProvider>
    </DemoFrame>
  );
}
