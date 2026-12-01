"use client";

/**
 * Harness glue: shows `copilotkit.trajectoryId` live via the documented
 * `onTrajectoryChanged` subscriber, plus the last capture error code.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories-reference#core-methods
 */
import { useCopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

export function TrajectoryStatus({ lastError }: { lastError?: string | null }) {
  const { copilotkit } = useCopilotKit();
  const [trajectoryId, setTrajectoryId] = useState<string | null>(copilotkit.trajectoryId);

  useEffect(() => {
    setTrajectoryId(copilotkit.trajectoryId);
    const sub = copilotkit.subscribe({
      onTrajectoryChanged: ({ trajectoryId }) => setTrajectoryId(trajectoryId),
    });
    return () => sub.unsubscribe();
  }, [copilotkit]);

  return (
    <p className="text-xs" data-testid="trajectory-status" data-trajectory={trajectoryId ?? ""} data-error={lastError ?? ""}>
      trajectoryId:{" "}
      <code data-testid="trajectory-id" className={trajectoryId ? "text-emerald-600" : "text-slate-500"}>
        {trajectoryId ?? "null (not connected)"}
      </code>
      {lastError && (
        <>
          {" "}
          · last capture error: <code data-testid="trajectory-error" className="text-rose-600">{lastError}</code>
        </>
      )}
    </p>
  );
}
