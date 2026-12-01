"use client";

import { CopilotKit } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";

import { nestedInspectorSetting } from "@/lib/inspector";

/** The one agent `/api/copilotkit-threads` advertises. */
export const THREADS_AGENT_ID = "threads-agent";

/** Same demo identity the root provider sends; `identifyUser` reads it. */
export const DEMO_USER_ID = process.env.NEXT_PUBLIC_DEMO_USER_ID ?? "harness-local";
const DEMO_USER_NAME = process.env.NEXT_PUBLIC_DEMO_USER_NAME ?? "Harness User";

/**
 * Harness glue shared by every Threads / AG-UI Streams demo: a nested
 * `<CopilotKit>` pointed at the Intelligence runtime instead of the app-wide
 * SSE runtime. The doc samples write `<CopilotKitProvider runtimeUrl=...>`;
 * this is the same provider with the repo's agent id and identity headers.
 * The nested provider owns the inspector on these routes (`nestedProvider`).
 */
export function ThreadsProvider({ children }: { children: ReactNode }) {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-threads"
      agent={THREADS_AGENT_ID}
      headers={{ "x-user-id": DEMO_USER_ID, "x-user-name": DEMO_USER_NAME }}
      enableInspector={nestedInspectorSetting}
      onError={(event) => console.error("[CopilotKit threads]", event)}
    >
      {children}
    </CopilotKit>
  );
}
