"use client";
// Doc: https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/capture-interactions
// The two components the page prints, verbatim (only data-testids and the
// `data-copilotkit-action` from "Name the actions that matter" combined in).
import { useCopilotKit } from "@copilotkit/react-core/v2";

// #region start-capture
export function StartCaptureButton() {
  const { copilotkit } = useCopilotKit();

  async function startCapture() {
    const result = await copilotkit.startTrajectory();
    if (result.status === "error") {
      console.warn("Trajectory capture:", result.code);
    }
  }

  return (
    <button data-testid="start-capture" onClick={startCapture}>Start capture</button>
  );
}
// #endregion start-capture

// #region approve
export function ApproveButton({
  dealId,
  approveDeal,
}: {
  dealId: string;
  approveDeal: (id: string) => Promise<void>;
}) {
  const { copilotkit } = useCopilotKit();

  async function approve() {
    await approveDeal(dealId);
    copilotkit.emitTrajectoryEvent("deal.approved", { dealId });
  }

  return (
    <button data-testid="approve-deal" data-copilotkit-action="deal.approve" onClick={approve}>
      Approve
    </button>
  );
}
// #endregion approve
