/**
 * Nav entries for the "threads-basics" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Threads",
    routes: [
      {
        path: "/prebuilt-components/copilot-threads-drawer",
        title: "Threads Drawer",
        docPath: "/claude-sdk-typescript/prebuilt-components/copilot-threads-drawer",
        summary:
          "CopilotThreadsDrawer + CopilotChat under one CopilotChatConfigurationProvider on an Intelligence runtime: list, switch (history replays), new, archive, delete.",
        status: "partial",
        statusNote:
          "No COPILOTKIT_LICENSE_TOKEN: the drawer is NOT locked (/info: licenseStatus \"unknown\", runtimeEntitlements \"unavailable\") — list, live new row after a run, row select → history replay (same tab and on a fresh page load), the doc's own New conversation button, row menu Archive, and the Active/All filter all worked. Not verified: Delete via the row menu (deleteThread itself verified on /intelligence/threads-explained); INTERMITTENT: after a page reload, selecting a freshly created thread sometimes renders an empty chat although the Intelligence socket delivers the replay (connected → ag_ui_events → replay_complete, then the client sends phx_leave twice) — seen on this route and /headless-threads, about half of attempts.",
        hasDemo: true,
        agentId: "threads-agent",
        nestedProvider: true,
        premium: true,
      },
      {
        path: "/headless-threads",
        title: "Headless Threads",
        docPath: "/claude-sdk-typescript/headless-threads",
        summary:
          "A hand-built thread list over useThreads (rename, archive, delete, pagination) feeding <CopilotChat threadId>, plus the thread-scoped useAgent shape.",
        status: "partial",
        statusNote:
          "useThreads list, live new row (realtime to a 2nd tab 1 of 2 runs), Rename (synced to 2nd tab 2/2), Archive, and threadId handoff with history replay work (replay verified on a fresh page). INTERMITTENT: after reload, selecting a just-created thread rendered an empty chat in 2 of 3 runs even with the pinned agent off; the WS replay arrived, then phx_leave x2. A follow-up message in that state runs with no history, and Intelligence's later replay holds only that run. Also: with the doc's thread-scoped useAgent({ agentId: chat-<id>, runtimeAgentId, threadId }) mounted for the selected thread, the chat rendered empty (1/1, same WS pattern) where the same click without it rendered the history — so the demo keeps it behind a checkbox (off). Its list call goes out as /threads?agentId=chat-<id>.",
        hasDemo: true,
        agentId: "threads-agent",
        nestedProvider: true,
        premium: true,
      },
    ],
  },
  {
    title: "Frontend Tools",
    routes: [
      {
        path: "/frontend-tools",
        title: "Frontend tools",
        docPath: "/claude-sdk-typescript/frontend-tools",
        summary:
          "useFrontendTool change_background runs in the browser and repaints the page; useFrontendTools registers one open_<report> tool per item in state.",
        status: "working",
        hasDemo: true,
        agentId: "frontend-tools",
      },
    ],
  },
];
