"use client";

import { CopilotKit } from "@copilotkit/react-core/v2";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { rootInspectorSetting } from "@/lib/inspector";

/**
 * The Quickstart's `app/providers.tsx`:
 *   <CopilotKit runtimeUrl="/api/copilotkit" agent="default">
 * https://docs.copilotkit.ai/claude-sdk-typescript/quickstart#mount-copilotkit-in-react
 *
 * One provider for the whole app, so a conversation survives navigation.
 * `agent="default"` is the doc's agent; individual demos pick their own agent
 * per surface with `agentId`. Demos whose doc page is *about* the provider
 * (its own runtime, Intelligence, voice...) mount a nested `<CopilotKit>`.
 *
 * Harness-only additions: a demo identity header (threads are per user), the
 * inspector toggle (`lib/inspector.ts`), and error logging.
 */
const DEMO_USER_ID = process.env.NEXT_PUBLIC_DEMO_USER_ID ?? "harness-local";
const DEMO_USER_NAME = process.env.NEXT_PUBLIC_DEMO_USER_NAME ?? "Harness User";

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit"
      agent="default"
      headers={{ "x-user-id": DEMO_USER_ID, "x-user-name": DEMO_USER_NAME }}
      // `showDevConsole` is deprecated on <CopilotKit> in 1.89; `enableInspector`
      // is its replacement (default: on for localhost dev builds only).
      enableInspector={rootInspectorSetting(pathname) !== false}
      onError={(event) => {
        console.error("[CopilotKit]", event);
      }}
    >
      {children}
    </CopilotKit>
  );
}
