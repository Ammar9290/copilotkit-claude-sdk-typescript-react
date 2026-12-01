import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/learning" />

      <Panel
        title="What it demonstrates"
        actions={<Link href="/learning/demo-chat" className="text-sm text-[var(--accent)] underline">Open demo →</Link>}
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The two runtime-side Learning connections, plus the server management API. On the Intelligence
          runtime, <code>getLearningContainerId</code> sends every <code>intelligence-agent</code> Thread to the{" "}
          <code>harness-learning</code> Learning Space, and <code>getTrajectoryLearningContainerIds</code> assigns
          captured Trajectories to the same Space. The demo&apos;s right pane calls{" "}
          <code>intelligence.experimental.learning.*</code> from a route handler to list the Space, its runs and its
          Skill candidates, and can start a manual run.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Review this expense: $420 team dinner, no receipt attached. Approve or reject?"]}
            expect={<>The pane shows <code>harness-learning — Harness learning</code> with its run and candidate lists. The chat run succeeds, which shows the runtime accepted the container id when it created and locked the Thread. <b>Start manual run now</b> returns an admitted run id, or a Learning error code.</>}
            fail={<>A 500 on the chat run means the container id failed validation. A <code>learning-error</code> in the pane means the project key cannot use the Learning management API.</>}
          />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <Callout tone="premium" title="Needs Intelligence with Automatic Learning">
          Uses the cloud project key. Learning runs, insights and Skill review happen in Intelligence. A real Skill candidate needs about 15 eligible Threads and an analysis run.
        </Callout>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>The doc creates the Space in the dashboard or with <code>npx copilotkit@latest learning containers create</code>, and both need an interactive login. The CLI was not used: the <code>harness-learning</code> Space was created once with <code>POST /api/v1/learning/containers</code> and the project key, a REST call the doc does not mention. The SDK has no create method.</li>
          <li>The doc&apos;s ids (<code>expense-agent</code> / <code>expense-review</code>) are replaced with this harness&apos;s agent and Space.</li>
          <li>The management methods are wrapped in route handlers. The doc requires authorizing each app user before calling them, and this harness has no such check.</li>
        </ul>
      </Panel>

      <Panel title="Implementation">
        <SourceCode file="frontend/src/app/api/copilotkit-intelligence/[[...slug]]/route.ts" region="intelligence" />
        <div className="mt-4">
          <SourceCodeGroup
            files={[
              { file: "frontend/src/app/learning/manage/route.ts" },
              { file: "frontend/src/app/learning/demo-chat/page.tsx" },
            ]}
          />
        </div>
      </Panel>
    </>
  );
}
