import { Notes } from "@/components/backend-runtime/notes";
import { CodeBlock, Panel } from "@/components/ui";

const BOUNDED = `$ ../backend/node_modules/.bin/tsx src/app/backend/agent-runner/check-bounded-runner.ts   (2026-11-20)
maxThreads=2, ran 3 threads → listThreads(): ["thread-c","thread-b"]
PASS eviction (LRU thread-a dropped)          [+ the one-time "[CopilotKit] InMemoryAgentRunner evicted…" warning]
default onConcurrentRun → second run threw: Thread already running
PASS throw
supersede → run #1 events: ["RUN_STARTED","RUN_FINISHED"] | run #2 events: ["RUN_STARTED","RUN_FINISHED"]
PASS supersede (second run finished)`;

export default function Page() {
  return (
    <Notes
      path="/backend/agent-runner"
      what={
        <>
          <p>
            The runner decides where thread history lives. Tab 1 is the doc&apos;s durable setup:{" "}
            <code>SqliteAgentRunner({"{ dbPath: \"./data/threads.db\" }"})</code> with the doc&apos;s BuiltInAgent. The
            thread id is kept in the URL, so a reload reconnects and the transcript comes back; a harness button opens a{" "}
            <i>second</i> SqliteAgentRunner on the same file and replays the thread, proving the history is in the file.
          </p>
          <p>
            Tab 2 is the doc&apos;s <code>MyRunner extends InMemoryAgentRunner</code> with{" "}
            <code>onConcurrentRun: &quot;supersede&quot;</code>; its override log shows <code>run</code> /{" "}
            <code>connect</code> being called. The memory limits are process-global, so they are checked in a separate
            process (output below) rather than inside the Next server.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Remember the word PINEAPPLE. Reply with exactly: noted", "(reload the page)"],
        expect:
          "After reload the user message and reply are still shown. 'Replay from a fresh runner' reports runsInFile ≥ 1 and the replayed messages. GET /threads/:id/messages returns 422 (the doc: SqliteAgentRunner opts out of local thread routes). In tab 2 the override log lists run and connect calls and 'Fire two runs' shows run #2 finishing.",
        fail: "An empty chat after reload: the runner did not persist or connect did not replay.",
      }}
      sources={[
        { file: "frontend/src/app/api/copilotkit-agent-runner/[[...slug]]/route.ts" },
        { file: "frontend/src/app/backend/agent-runner/my-runner.ts" },
        { file: "frontend/src/app/api/copilotkit-agent-runner-memory/[[...slug]]/route.ts" },
        { file: "frontend/src/app/backend/agent-runner/check-bounded-runner.ts" },
        { file: "frontend/src/app/backend/agent-runner/demo-chat/page.tsx" },
      ]}
      discrepancies={[
        <>
          Verified (2026-11-20): after a reload the SQLite thread&apos;s user message and reply come back; a second{" "}
          <code>SqliteAgentRunner</code> on the same file replays the run&apos;s events; with{" "}
          <code>onConcurrentRun: &quot;supersede&quot;</code> run #1 ends <code>RUN_ERROR: This operation was aborted</code>{" "}
          and run #2 finishes; the SQLite runner (default) rejects the overlapping run with{" "}
          <code>RUN_ERROR: Thread already running</code>.
        </>,
        <>
          SqliteAgentRunner&apos;s thread read routes do answer <code>422</code>, as the doc says — but the body is{" "}
          <code>Missing CopilotKitIntelligence configuration. Thread operations require a CopilotKitIntelligence instance…</code>
          , which points at Intelligence rather than at the runner opting out.
        </>,
        <>
          The doc never mentions that <code>./data</code> must exist; the harness creates it. Without{" "}
          <code>identifyUser</code> threads are recorded under owner <code>&quot;&quot;</code>, so another runner on the file
          must <code>connect({"{ threadId, ownerId: \"\" }"})</code> to see them (an omitted <code>ownerId</code> acts as
          the server owner and replays nothing).
        </>,
        <>
          In-memory limits / eviction / concurrency were verified out of process (panel below); the doc&apos;s sample
          values were used except <code>maxThreads</code>, lowered to 2 to observe eviction.
        </>,
      ]}
    >
      <Panel title="In-memory limits & concurrency — out-of-process check">
        <CodeBlock code={BOUNDED} language="bash" />
      </Panel>
    </Notes>
  );
}
