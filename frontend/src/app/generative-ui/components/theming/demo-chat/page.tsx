"use client";

/**
 * /generative-ui/components/theming demo: the page's `theme` option on the provider, as published.
 * A second section uses the "Colors for each mode" theme. The "Dark mode" script and the CSS rule are
 * rendered in this route (CHANGED: the page puts the script in the root <head>; this harness's root
 * layout is shared by every page). HARNESS glue: the switcher and the Inspector hand-off.
 */
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { Sections } from "../../_shared/sections";
import { colorSchemeScript, modeTheme, surfaceCss } from "../theme";

// #region doc
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2"; // ADDED: imports not shown
import { standardUI } from "@copilotkit/react-core/v2/generative-ui"; // ADDED

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider
      runtimeUrl="/api/copilotkit"
      generativeUI={{
        ui: standardUI,
        theme: {
          "--a2ui-color-accent": "#d97706",
          "--a2ui-font-family": "Inter, sans-serif",
          "--a2ui-radius-md": "10px",
        },
      }}
      enableInspector={nestedInspectorSetting} // HARNESS: the nested provider owns the Inspector
    >
      {children}
    </CopilotKitProvider>
  );
}
// #endregion doc

export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/components/theming" subtitle="agent: default · ui: standardUI + theme">
      <script dangerouslySetInnerHTML={{ __html: colorSchemeScript }} />
      <style>{surfaceCss}</style>
      <Sections
        sections={[
          { id: "theme", label: "theme (accent, font, radius)", render: () => <Providers><CopilotChat className="h-full" /></Providers> },
          {
            id: "modes",
            label: "Colors for each mode",
            render: () => (
              <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: standardUI, theme: modeTheme }} enableInspector={nestedInspectorSetting}>
                <CopilotChat className="h-full" />
              </CopilotKitProvider>
            ),
          },
        ]}
      />
    </DemoFrame>
  );
}
