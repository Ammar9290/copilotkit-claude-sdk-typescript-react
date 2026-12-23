/**
 * Out-of-process check for /backend/agent-runner's "Bounding in-memory
 * history" and "Handling a second run on a busy thread" sections. Runs in its
 * own Node process because the doc says the limits are process-global — doing
 * this inside the Next server would re-bound every other runtime in it.
 *
 * Run from frontend/:  ../backend/node_modules/.bin/tsx src/app/backend/agent-runner/check-bounded-runner.ts
 *
 * Uses the doc's constructor options (with maxThreads lowered to 2 so eviction
 * is observable) and the EchoAgent sample of the custom-ag-ui-agent doc page (./echo-agent.ts).
 */
import { InMemoryAgentRunner } from "@copilotkit/runtime/v2";
import { lastValueFrom, toArray } from "rxjs";
import { Observable } from "rxjs";
import { AbstractAgent, EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/client";

import { EchoAgent } from "./echo-agent"; // CHANGED: was ../custom-ag-ui-agent/echo-agent (route removed)

/** A slow agent so a second run can overlap it. */
class SlowAgent extends AbstractAgent {
  run(input: RunAgentInput): Observable<BaseEvent> {
    return new Observable<BaseEvent>((s) => {
      s.next({ type: EventType.RUN_STARTED, threadId: input.threadId, runId: input.runId });
      const t = setTimeout(() => {
        s.next({ type: EventType.RUN_FINISHED, threadId: input.threadId, runId: input.runId });
        s.complete();
      }, 800);
      return () => clearTimeout(t);
    });
  }
}

const input = (threadId: string, text = "hi"): RunAgentInput => ({
  threadId,
  runId: crypto.randomUUID(),
  messages: [{ id: crypto.randomUUID(), role: "user", content: text }],
  tools: [],
  context: [],
  state: {},
  forwardedProps: {},
});

async function main() {
  const runner = new InMemoryAgentRunner({
    maxThreads: 2, // doc: 200
    maxRunsPerThread: 50,
    maxBytes: 128 * 1024 ** 2, // 128 MiB
  });
  for (const id of ["thread-a", "thread-b", "thread-c"]) {
    // @ts-expect-error README §9: AbstractAgent from @ag-ui/client 1.0.2 vs runtime's 1.0.5
    await lastValueFrom(runner.run({ threadId: id, agent: new EchoAgent(), input: input(id) }).pipe(toArray()));
  }
  const listed = runner.listThreads().map((t) => t.id);
  console.log("maxThreads=2, ran 3 threads → listThreads():", JSON.stringify(listed));
  console.log(listed.length === 2 && !listed.includes("thread-a") ? "PASS eviction (LRU thread-a dropped)" : "FAIL eviction");

  // Default onConcurrentRun ("throw")
  const busy = new InMemoryAgentRunner();
  // @ts-expect-error README §9
  const first = lastValueFrom(busy.run({ threadId: "busy", agent: new SlowAgent(), input: input("busy") }).pipe(toArray()));
  try {
    // @ts-expect-error README §9
    await lastValueFrom(busy.run({ threadId: "busy", agent: new SlowAgent(), input: input("busy") }).pipe(toArray()));
    console.log("FAIL throw: second run was accepted");
  } catch (e) {
    console.log(`default onConcurrentRun → second run threw: ${(e as Error).message}`);
    console.log(/already running/i.test((e as Error).message) ? "PASS throw" : "FAIL throw (unexpected message)");
  }
  await first;

  // "supersede"
  const sup = new InMemoryAgentRunner({ onConcurrentRun: "supersede" });
  // @ts-expect-error README §9
  const a = lastValueFrom(sup.run({ threadId: "s", agent: new SlowAgent(), input: input("s") }).pipe(toArray())).catch((e) => [{ type: `ERROR ${e}` }]);
  await new Promise((r) => setTimeout(r, 100));
  // @ts-expect-error README §9
  const b = await lastValueFrom(sup.run({ threadId: "s", agent: new SlowAgent(), input: input("s") }).pipe(toArray()));
  const aTypes = (await a).map((e) => (e as { type: string }).type);
  console.log("supersede → run #1 events:", JSON.stringify(aTypes), "| run #2 events:", JSON.stringify(b.map((e) => e.type)));
  console.log(b.at(-1)?.type === EventType.RUN_FINISHED ? "PASS supersede (second run finished)" : "FAIL supersede");
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
