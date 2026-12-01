import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/prebuilt-components/chat-controls" />

      <Panel
        title="What it demonstrates"
        description="Owning the prebuilt chat's open state from your own UI (controlled props, or the chat-configuration context), and receiving thumbs-up/down callbacks on assistant replies."
      >
        <TryIt
          prompts={["Say something worth rating."]}
          expect={
            <ul className="list-disc pl-4">
              <li>
                Tab 1: “Ask the assistant” opens the sidebar and <code>chatOpen</code> flips to{" "}
                <code>true</code>; closing it from its own ✕ sets it back to <code>false</code>.
              </li>
              <li>
                Send the prompt in the sidebar, hover the reply, click 👍 — a{" "}
                <code>feedback · up · &lt;message id&gt;</code> row appears in the analytics log (👎 gives{" "}
                <code>down</code>).
              </li>
              <li>
                Tab 2: “Close chat” / “Ask the assistant” (outside the popup) close and open it through{" "}
                <code>setModalOpen</code>; the toggle label follows <code>isModalOpen</code>, and the
                popup&apos;s own ✕ flips the label back.
              </li>
              <li>
                Probe: per the doc it should read “nothing”. <b>Observed: “a button”</b> — see
                discrepancies.
              </li>
            </ul>
          }
          fail="Buttons do nothing (state not wired), no thumbs on replies (handlers not reaching the slot), or the log stays empty after a click."
        />
      </Panel>

      <Panel title="Implementation" description="Read from disk.">
        <div className="space-y-4">
          <SourceCode file="frontend/src/app/prebuilt-components/chat-controls/demo-chat/page.tsx" />
          <SourceCode file="frontend/src/app/prebuilt-components/chat-controls/demo-chat/analytics.ts" />
          <SourceCode file="backend/src/agents/getting-started.ts" region="prebuilt" />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            The feedback snippet calls <code>analytics.track(…)</code> without saying what{" "}
            <code>analytics</code> is; a local recorder stands in so the calls are visible.
          </li>
          <li>
            The doc&apos;s <code>OpenChatButton</code> comment says the prebuilt popup/sidebar &quot;create
            it for you&quot;, but the callout below it clarifies that state exists only inside the chat — a
            sibling button needs its own <code>CopilotChatConfigurationProvider</code>. Tab 2 and the probe test both
            halves of that.
          </li>
          <li>
            The doc snippets don&apos;t set <code>agentId</code>; the harness adds{" "}
            <code>agentId=&quot;chat-controls&quot;</code> so this page has its own conversation, and
            mounts one surface at a time (tabs) so their modal states do not interfere.
          </li>
          <li>
            <b>The <code>OpenChatButton</code> guard never fires inside <code>&lt;CopilotKit&gt;</code>.</b>{" "}
            <code>&lt;CopilotKit&gt;</code> itself wraps the app in a{" "}
            <code>CopilotChatConfigurationProvider</code> (react-core 1.89), so{" "}
            <code>useCopilotChatConfiguration()</code> is never null and <code>setModalOpen</code>{" "}
            always exists. The probe renders a button; clicking it does nothing to the controlled sidebar.
          </li>
          <li>
            <b><code>defaultOpen={"{false}"}</code> not honoured in the prescribed setup.</b> A{" "}
            <code>&lt;CopilotPopup defaultOpen={"{false}"} /&gt;</code> inside{" "}
            <code>&lt;CopilotChatConfigurationProvider isModalDefaultOpen={"{false}"}&gt;</code> comes up
            open on mount (toggle reads “Close chat”); setModalOpen and the popup&apos;s own close work after
            that.
          </li>
          <li>
            Both prebuilt surfaces default to open: <code>defaultOpen</code> defaults to <code>true</code>{" "}
            in 1.89 (the doc does not state the default).
          </li>
        </ul>
      </Panel>
    </div>
  );
}
