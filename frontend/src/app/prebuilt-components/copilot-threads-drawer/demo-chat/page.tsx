"use client";

import {
  CopilotChatConfigurationProvider,
  CopilotChat,
  CopilotThreadsDrawer,
  useCopilotChatConfiguration,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import {
  THREADS_AGENT_ID,
  ThreadsProvider,
} from "@/components/threads-streams/threads-provider";

// #region doc
// Doc: "Add your own 'New conversation' button" — verbatim.
function NewConversationButton() {
  const configuration = useCopilotChatConfiguration();

  return (
    <button
      type="button"
      data-testid="own-new-conversation"
      onClick={() => configuration?.startNewThread()}
      className="rounded-md border border-slate-300 px-3 py-1 text-sm dark:border-slate-600"
    >
      New conversation
    </button>
  );
}

// Doc: "Set up the Threads Drawer" + the own-button variant. The doc's
// `<CopilotKitProvider runtimeUrl="/api/copilotkit">` is <ThreadsProvider>
// (harness glue: nested provider on the Intelligence runtime).
export default function Page() {
  return (
    <DemoFrame
      parentPath="/prebuilt-components/copilot-threads-drawer"
      subtitle={`agent: ${THREADS_AGENT_ID} · CopilotThreadsDrawer + CopilotChat`}
    >
      <ThreadsProvider>
        <CopilotChatConfigurationProvider>
          {/* doc: height "100dvh" — harness: "100%" inside DemoFrame */}
          <div style={{ display: "flex", height: "100%" }} data-testid="drawer-layout">
            <CopilotThreadsDrawer />
            {/* doc: <main style={{ flex: 1 }}> — `minWidth: 0` is harness
                glue so the chat may shrink beside the drawer */}
            <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
              <header className="flex shrink-0 items-center gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-800">
                <NewConversationButton />
              </header>
              <div style={{ flex: 1, minHeight: 0 }}>
                <CopilotChat />
              </div>
            </main>
          </div>
        </CopilotChatConfigurationProvider>
      </ThreadsProvider>
    </DemoFrame>
  );
}
// #endregion doc
