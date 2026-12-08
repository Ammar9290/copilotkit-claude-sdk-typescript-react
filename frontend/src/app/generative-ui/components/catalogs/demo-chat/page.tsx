"use client";

/**
 * /generative-ui/components/catalogs demo: the page's `shopUI` (app/catalog.tsx) given to the provider,
 * as published ("Then give it to the provider"). The side panel shows `exportA2UICatalog` of the
 * page's combined catalog. HARNESS glue: the products context and the Inspector hand-off.
 */
import { useMemo } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { ProductsContext } from "../../_shared/products";
import { exportCatalogs } from "../more-catalogs";

// #region doc
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2"; // ADDED: imports not shown
import { shopUI } from "../catalog"; // ADDED: import not shown

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: shopUI }}
      enableInspector={nestedInspectorSetting} // HARNESS: the nested provider owns the Inspector
    >
      {children}
    </CopilotKitProvider>
  );
}
// #endregion doc

export default function Page() {
  const json = useMemo(() => {
    try {
      return JSON.stringify(exportCatalogs(), null, 2);
    } catch (error) {
      return `exportA2UICatalog threw:\n${String(error)}`;
    }
  }, []);
  return (
    <DemoFrame parentPath="/generative-ui/components/catalogs" subtitle="agent: default · ui: shopUI">
      <Providers>
        <ProductsContext />
        <div className="grid h-full grid-cols-1 lg:grid-cols-[1fr_380px]">
          <CopilotChat className="h-full min-h-0" />
          <pre className="hidden min-h-0 overflow-auto border-l border-slate-200 p-3 text-[11px] lg:block dark:border-slate-800">
            {json}
          </pre>
        </div>
      </Providers>
    </DemoFrame>
  );
}
