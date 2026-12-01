"use client";

import { CopilotChat } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

// #region demo
// DOC "Scoping the theme": import the stylesheet from the page module and let
// Next bundle it with the route.
import "./theme.css";

/**
 * Every styling layer the CSS page teaches, on one surface: the v2 shadcn
 * tokens on `[data-copilotkit]`, `.copilotKit*` class overrides (bubble,
 * messages, input fonts), and the `labels` prop for copy. All scoped under
 * `.chat-css-demo-scope` so nothing leaks into the rest of the harness.
 */
export default function Page() {
  return (
    <DemoFrame
      parentPath="/custom-look-and-feel/css"
      subtitle="agent: chat-customization-css"
    >
      <div className="chat-css-demo-scope h-full" data-testid="css-demo-scope">
        <div className="mx-auto h-full w-full max-w-4xl">
          <CopilotChat
            agentId="chat-customization-css"
            // DOC "Custom Labels", verbatim.
            labels={{
              welcomeMessageText: "Hello! How can I help you today?",
              modalHeaderTitle: "My Copilot",
              chatInputPlaceholder: "Ask me anything!",
            }}
          />
        </div>
      </div>
    </DemoFrame>
  );
}
// #endregion demo
