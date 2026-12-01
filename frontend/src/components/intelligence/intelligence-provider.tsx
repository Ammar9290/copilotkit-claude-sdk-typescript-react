"use client";

/**
 * The Intelligence quickstart's "Connect your frontend" provider:
 *   <CopilotKitProvider runtimeUrl="/api/copilotkit" useSingleEndpoint={false}>
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/quickstart#connect-your-frontend
 *
 * Harness glue: it is nested inside the app's root provider (so these pages set
 * `nestedProvider: true`), points at this group's Intelligence runtime, sends
 * the demo identity headers the runtime's `identifyUser` reads, and passes
 * `learning` through for the Trajectories pages.
 */
import { CopilotKitProvider } from "@copilotkit/react-core/v2";
import type { ComponentProps, ReactNode } from "react";

import { nestedInspectorSetting } from "@/lib/inspector";

export const INTELLIGENCE_RUNTIME_URL = "/api/copilotkit-intelligence";
const DEMO_USER_ID = process.env.NEXT_PUBLIC_DEMO_USER_ID ?? "harness-local";
const DEMO_USER_NAME = process.env.NEXT_PUBLIC_DEMO_USER_NAME ?? "Harness User";

type Learning = ComponentProps<typeof CopilotKitProvider>["learning"];

export function IntelligenceProvider({
  children,
  learning,
}: {
  children: ReactNode;
  learning?: Learning;
}) {
  return (
    <CopilotKitProvider
      runtimeUrl={INTELLIGENCE_RUNTIME_URL}
      useSingleEndpoint={false}
      headers={{ "x-user-id": DEMO_USER_ID, "x-user-name": DEMO_USER_NAME }}
      enableInspector={nestedInspectorSetting}
      learning={learning}
    >
      {children}
    </CopilotKitProvider>
  );
}
