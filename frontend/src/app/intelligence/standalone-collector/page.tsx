import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/standalone-collector" />

      <Panel
        title="What it demonstrates"
        actions={<Link href="/intelligence/standalone-collector/demo-chat" className="text-sm text-[var(--accent)] underline">Open demo →</Link>}
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <code>@copilotkit/learning</code> on its own, with no CopilotKit provider and no Intelligence. The
          doc&apos;s <code>capture.ts</code> creates a collector with an <code>httpSink</code> and starts it. The
          collector batches clicks, input edits, navigation and network events, plus any developer events,
          and posts them to an endpoint you host. The demo&apos;s endpoint stores the batches in memory and the
          right-hand pane shows what arrived.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "Click “Approve invoice”, type in Greeting, type in Private note, click “Export CSV”",
            ]}
            expect={<>Within about 2 s the right pane fills with batches: a <code>page</code> event, <code>click</code> events labelled with the button text, an <code>input</code> event for Greeting (field name, not your text), and <code>report.exported</code> with <code>&#123;format:&quot;csv&quot;,rows:120&#125;</code>. The Private note field (<code>data-copilotkit-ignore</code>) produces no input event. After <code>collector.stop()</code> no new events arrive.</>}
            fail={<>Zero batches means <code>start()</code> never ran or the sink URL 404s. If the sink&apos;s own POSTs show up as <code>network</code> events, <code>httpSink</code> did not add itself to <code>ignoreUrls</code>.</>}
          />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>The doc&apos;s <code>capture.ts</code> calls <code>collector.start()</code> at module load. In Next that would also run during server rendering, so the demo imports the module dynamically in the browser. The file itself is unchanged.</li>
          <li>The sink URL is <code>/intelligence/standalone-collector/learning-events</code> instead of the doc&apos;s <code>/api/learning-events</code>, so the route stays inside this page&apos;s folder. The doc prints no receiving endpoint, so the route handler is harness code.</li>
          <li>Typing: the <code>Collector.emit</code> type in 1.89 takes <code>Record&lt;string, unknown&gt;</code>, which matches the doc&apos;s object payload.</li>
        </ul>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/intelligence/standalone-collector/capture.ts" },
            { file: "frontend/src/app/intelligence/standalone-collector/demo-chat/page.tsx" },
            { file: "frontend/src/app/intelligence/standalone-collector/learning-events/route.ts" },
          ]}
        />
      </Panel>
    </>
  );
}
