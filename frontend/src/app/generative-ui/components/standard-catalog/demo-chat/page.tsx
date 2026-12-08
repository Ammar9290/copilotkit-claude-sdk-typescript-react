"use client";

/**
 * /generative-ui/components/standard-catalog demo. First section: "Use it as it is", the provider with
 * `standardUI`, as published. The other sections give the same provider the page's three custom
 * catalogs (extend, omit, override). HARNESS glue: the switcher and the Inspector hand-off.
 */
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { Sections } from "../../_shared/sections";
import { extendUI, omitUI, overrideUI } from "../catalogs";

// #region doc
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2"; // ADDED: imports not shown
import { standardUI } from "@copilotkit/react-core/v2/generative-ui";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: standardUI }}
      enableInspector={nestedInspectorSetting} // HARNESS: the nested provider owns the Inspector
    >
      {children}
    </CopilotKitProvider>
  );
}
// #endregion doc

function Custom({ ui }: { ui: typeof extendUI | typeof omitUI | typeof overrideUI }) {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui }} enableInspector={nestedInspectorSetting}>
      <CopilotChat className="h-full" />
    </CopilotKitProvider>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/components/standard-catalog" subtitle="agent: default">
      <Sections
        sections={[
          { id: "standard", label: "standardUI as it is", render: () => <Providers><CopilotChat className="h-full" /></Providers> },
          { id: "extend", label: "Add your own (ProductCard)", render: () => <Custom ui={extendUI} /> },
          { id: "omit", label: "Drop Map, Video, HtmlView", render: () => <Custom ui={omitUI} /> },
          { id: "override", label: "Replace Card (MyCard)", render: () => <Custom ui={overrideUI} /> },
        ]}
      />
    </DemoFrame>
  );
}
