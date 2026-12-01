"use client";

import {
  CopilotChat,
  CopilotChatConfigurationProvider,
  CopilotChatInput,
  randomUUID,
  useAgent,
  useCopilotChatConfiguration,
  useCopilotKit,
  useThreads,
} from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import {
  THREADS_AGENT_ID,
  ThreadsProvider,
} from "@/components/threads-streams/threads-provider";

/**
 * Harness mock of the doc's undefined `myApi` ("your backend"): mints an id the
 * way a DB insert would hand one back. Nothing is stored — Intelligence
 * creates its record on the first run, per the BYO-thread-system page.
 */
const myApi = {
  async createThread() {
    return { id: crypto.randomUUID() };
  },
};

// #region doc
// Doc "Switching threads and starting new ones" — ThreadControls, with the
// doc's free `existingId` supplied by a picker over useThreads (harness).
function ThreadControls() {
  const config = useCopilotChatConfiguration();
  const { threads } = useThreads({ agentId: THREADS_AGENT_ID });
  const [picked, setPicked] = useState("");
  const existingId = picked || threads[0]?.id;

  // Doc "Creating a thread with your own API" — recommended: mint up front.
  async function startConversation() {
    const { id } = await myApi.createThread(); // your backend
    config?.setActiveThreadId(id, { explicit: true });
  }

  return (
    <div className="space-y-3">
      <select
        data-testid="thread-pick"
        value={existingId ?? ""}
        onChange={(e) => setPicked(e.target.value)}
        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800"
      >
        {threads.length === 0 && <option value="">No threads yet</option>}
        {threads.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name ?? "New conversation"}
          </option>
        ))}
      </select>
      <div className="flex flex-wrap gap-2 text-sm">
        {/* Restore a known conversation (explicit → replays history) */}
        <button data-testid="open-conversation" disabled={!existingId} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600" onClick={() => existingId && config?.setActiveThreadId(existingId, { explicit: true })}>
          Open conversation
        </button>
        <button data-testid="open-no-replay" disabled={!existingId} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600" onClick={() => existingId && config?.setActiveThreadId(existingId, { explicit: false })}>
          Set id, explicit: false
        </button>
        {/* Start a fresh, empty conversation (mints a new non-explicit id) */}
        <button data-testid="new-chat" className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-white" onClick={() => config?.startNewThread()}>
          New chat
        </button>
        <button data-testid="mint-up-front" className="rounded-md border border-slate-300 px-3 py-1.5 dark:border-slate-600" onClick={startConversation}>
          Mint via my API
        </button>
      </div>
    </div>
  );
}

// Doc "How history is restored" — manual hydration: read agent.messages.
function MyComponent() {
  const { agent } = useAgent({ agentId: THREADS_AGENT_ID });
  const messages = agent.messages;
  return (
    <p className="text-xs text-slate-500">
      <code>agent.messages.length</code> ={" "}
      <span data-testid="agent-message-count">{messages.length}</span>
    </p>
  );
}

// Doc "At submit-time (headless only)". The doc ends at "...then trigger the
// run with your send logic"; harness glue supplies that with
// `copilotkit.runAgent({ agent })`.
function MyInput() {
  const { agent } = useAgent({ agentId: THREADS_AGENT_ID });
  const { copilotkit } = useCopilotKit(); // harness

  return (
    <CopilotChatInput
      onSubmitMessage={async (text) => {
        const { id } = await myApi.createThread(); // your backend
        agent.threadId = id; // set it on the agent directly
        agent.addMessage({ id: randomUUID(), role: "user", content: text });
        await copilotkit.runAgent({ agent }); // harness: "your send logic"
      }}
    />
  );
}
// #endregion doc

function Readout() {
  const config = useCopilotChatConfiguration();
  const { agent } = useAgent({ agentId: THREADS_AGENT_ID });
  // Harness: the minted id differs between server render and client, so the
  // readout renders after mount only (avoids a hydration mismatch).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-1 text-xs">
      <dt className="text-slate-500">config.threadId</dt>
      <dd className="break-all font-mono" data-testid="config-thread-id">{config?.threadId ?? "—"}</dd>
      <dt className="text-slate-500">explicit?</dt>
      <dd className="font-mono" data-testid="config-explicit">{String(config?.hasExplicitThreadId ?? false)}</dd>
      <dt className="text-slate-500">agent.threadId</dt>
      <dd className="break-all font-mono" data-testid="agent-thread-id">{agent.threadId}</dd>
    </dl>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/threads-lifecycle" subtitle={`agent: ${THREADS_AGENT_ID} · setActiveThreadId / startNewThread / hydration`}>
      <ThreadsProvider>
        {/* No threadId prop: the setters are the single source of truth. */}
        <CopilotChatConfigurationProvider agentId={THREADS_AGENT_ID}>
          <div className="grid h-full grid-cols-1 lg:grid-cols-[24rem_1fr]">
            {/* Chat first in DOM so it owns the first composer; shown on the right. */}
            <div className="min-h-0 lg:order-2" data-testid="lifecycle-chat">
              <CopilotChat />
            </div>
            <aside className="min-h-0 lg:order-1 space-y-5 overflow-y-auto border-r border-slate-200 p-4 dark:border-slate-800">
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Active thread</h2>
                <Readout />
                <MyComponent />
              </section>
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Switch or start</h2>
                <ThreadControls />
              </section>
              <section data-testid="submit-time">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Submit-time mint (headless input)</h2>
                <MyInput />
              </section>
            </aside>
          </div>
        </CopilotChatConfigurationProvider>
      </ThreadsProvider>
    </DemoFrame>
  );
}
