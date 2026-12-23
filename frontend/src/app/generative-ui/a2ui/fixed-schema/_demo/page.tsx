"use client";

/**
 * The page's "Pass the catalog to the provider" snippet (a JSX fragment) wrapped in a component.
 * https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/fixed-schema#pass-the-catalog-to-the-provider
 */
import { CopilotKit } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";

import { nestedInspectorSetting } from "@/lib/inspector";

// #region doc-import
import { catalog } from "./a2ui/catalog";
// #endregion doc-import

// ADDED: wrapper component; the page shows only the element.
export function FixedSchemaProvider({ children }: { children: ReactNode }) {
  return (
    // #region doc
    <CopilotKit
      runtimeUrl="/api/copilotkit-a2ui-fixed-schema" // CHANGED: page has "/api/copilotkit"; own runtime so its a2ui block stays off the shared one
      a2ui={{ catalog }}
      agent="a2ui-fixed-schema" // ADDED: the page's runtime registers only "a2ui-fixed-schema"; the snippet names no agent
      enableInspector={nestedInspectorSetting} // ADDED: harness inspector ownership (lib/inspector.ts)
    >
      {children}
    </CopilotKit>
    // #endregion doc
  );
}
