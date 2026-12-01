import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/voice" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          A second Copilot Runtime at <code>/api/copilotkit-voice</code> that
          carries a <code>TranscriptionService</code> (OpenAI Whisper through{" "}
          <code>@copilotkit/voice</code>). Because of that service,{" "}
          <code>/info</code> reports <code>audioFileTranscriptionEnabled: true</code>,
          so the composer gets a mic button that POSTs the recording to{" "}
          <code>/transcribe</code>. The page&apos;s sample-audio button skips the
          mic: it puts a canned phrase in the composer, so the route can be
          tested and recorded without a microphone. The agent is the
          Quickstart&apos;s root agent, as in the doc&apos;s route.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Click “🎙 Try a sample audio”, then send", "Click the mic, say “What is the weather in Tokyo?”, click again"]}
            expect="The sample button fills the composer with “What is the weather in Tokyo?”. Sending it streams a reply. The mic button is visible next to the composer, and a recording comes back as transcript text in the composer."
            fail="No mic button means /info does not advertise transcription. A transcribe error banner means the OpenAI call failed (check OPENAI_API_KEY in frontend/.env.local)."
          />
        </div>
        <div className="mt-4">
          <Callout tone="info" title="Needs OPENAI_API_KEY for the mic path">
            Transcription runs in the Next.js runtime, so the key is read from{" "}
            <code>frontend/.env.local</code>. Without it, the guarded service
            throws a readable error and the sample-audio path still works.
          </Callout>
        </div>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/voice/demo-chat/page.tsx" },
            { file: "frontend/src/app/voice/demo-chat/voice-chat.tsx" },
            { file: "frontend/src/app/voice/demo-chat/sample-audio-button.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Runtime route (own runtime)">
        <SourceCode file="frontend/src/app/api/copilotkit-voice/[[...slug]]/route.ts" />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The route imports <code>createClaudeHttpAgent</code> from{" "}
            <code>@/app/api/_shared/claude-http-agent</code>, which the page
            never publishes. A local function returning the Quickstart&apos;s{" "}
            <code>new HttpAgent({"{ url }"})</code> stands in for it.
          </li>
          <li>
            <code>&lt;VoiceChat /&gt;</code> is unpublished. The harness version
            follows the page&apos;s description: a native value setter plus a
            synthetic <code>input</code> event on{" "}
            <code>copilot-chat-textarea</code>.
          </li>
          <li>
            The route&apos;s comment mentions CopilotRuntime 1.59.4 and{" "}
            <code>@ag-ui/client@0.0.53</code>. This repo runs 1.89 and 1.0.2.
            The <code>as unknown as RuntimeAgent</code> bridge still compiles.
          </li>
          <li>
            Runtime bug found while testing: <code>handle-transcribe</code>{" "}
            classifies provider errors by substring, and any message containing{" "}
            &quot;length&quot; becomes <code>audio_too_long</code>. A 25&nbsp;ms
            clip (too SHORT for Whisper) is reported as &quot;Audio file is too
            long&quot;. The doc&apos;s advice to let provider errors through
            unchanged does not prevent this.
          </li>
          <li>
            Confirmed: a multipart field other than <code>audio</code> answers{" "}
            <code>invalid_request</code>, as the page warns.
          </li>
          <li>
            The page shows the route file twice, identically, under two headings.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
