/**
 * Nav entries for the "ag-ui-streams" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Intelligence · AG-UI Streams",
    routes: [
      {
        path: "/AG-UI-Streams",
        title: "Overview",
        docPath: "/claude-sdk-typescript/AG-UI-Streams",
        summary:
          "The overview's 'verify your first thread' check: drawer + chat on a stable threadId; reload the page and the recorded history replays.",
        status: "working",
        statusNote:
          "Verified: run → browser reload → same ?thread= id → both messages replayed from Intelligence. Late in testing, new runs on /api/copilotkit-threads intermittently failed with 502 {\"error\":\"Failed to start runner\",\"message\":\"Timed out joining channel\"} / \"Runner connection dropped\" (Intelligence realtime under load from parallel workers); retry when idle.",
        hasDemo: true,
        agentId: "threads-agent",
        nestedProvider: true,
        premium: true,
      },
      {
        path: "/intelligence/bring-your-own-thread-system",
        title: "Bring your own thread system",
        docPath: "/claude-sdk-typescript/intelligence/bring-your-own-thread-system",
        summary:
          "A mock native store's ids reused as CopilotChat threadIds; a live check shows the Intelligence record appears only after the first run.",
        status: "partial",
        statusNote:
          "Verified: native id reused as threadId; no Intelligence record on open (checked 8s); after the first run + reload the record exists (named from the message) and the history replays for the same id. Not verified: the record appearing live in the useThreads list without a reload (did not arrive within 180s in our run while the server was heavily loaded).",
        hasDemo: true,
        agentId: "threads-agent",
        nestedProvider: true,
        premium: true,
      },
      {
        path: "/intelligence/server-side-runs",
        title: "Server-side runs",
        docPath: "/claude-sdk-typescript/intelligence/server-side-runs",
        summary:
          "runAgentInThread from Next server actions (no browser attached); the stored run replays when the thread is opened. Also history fn, abort, busy thread.",
        status: "working",
        hasDemo: true,
        agentId: "threads-agent",
        nestedProvider: true,
        premium: true,
      },
      {
        path: "/threads-import",
        title: "Add to Existing Threads",
        docPath: "/claude-sdk-typescript/threads-import",
        summary:
          "Historical import into Intelligence — supported only for ADK, LangGraph, Mastra and Strands sources; summarised as reference.",
        status: "reference",
        statusNote:
          "No Claude Agent SDK import source or importer exists on the page; live recording without import is covered by /intelligence/bring-your-own-thread-system.",
        premium: true,
      },
      {
        path: "/threads-lifecycle",
        title: "Thread & History Lifecycle",
        docPath: "/claude-sdk-typescript/threads-lifecycle",
        summary:
          "setActiveThreadId({ explicit }) vs startNewThread on a non-prop-controlled chat, agent.messages hydration readout, up-front and submit-time thread minting.",
        status: "partial",
        statusNote:
          "Mint, run, explicit replay (setActiveThreadId explicit:true → history + agent.messages=2), startNewThread and up-front minting all work. Two doc claims fail: setActiveThreadId(id, { explicit: false }) leaves the already-shown history on screen (no welcome screen); the submit-time sample's agent.threadId = id is reverted to the chat configuration's id while <CopilotChat> is mounted, so the run is recorded under the configuration thread, not the minted one.",
        hasDemo: true,
        agentId: "threads-agent",
        nestedProvider: true,
        premium: true,
      },
      {
        path: "/intelligence/threads-explained",
        title: "Streams & Framework Threads",
        docPath: "/claude-sdk-typescript/intelligence/threads-explained",
        summary:
          "Auto-naming, archive vs delete with includeArchived / unarchiveThread, and mutation promises, on the live Intelligence thread list.",
        status: "working",
        hasDemo: true,
        agentId: "threads-agent",
        nestedProvider: true,
        premium: true,
      },
    ],
  },
];
