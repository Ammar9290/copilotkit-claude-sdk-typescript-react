import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Discrepancies, P } from "@/components/threads-streams/notes";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/prebuilt-components/copilot-threads-drawer" />

      <Panel title="What it demonstrates">
        <P>
          The prebuilt <code>&lt;CopilotThreadsDrawer&gt;</code> beside a <code>&lt;CopilotChat&gt;</code>, both under one{" "}
          <code>CopilotChatConfigurationProvider</code>. The drawer lists this user&apos;s Intelligence threads, switching a row
          replays that thread into the chat, and the row menu archives or deletes. The header button is the doc&apos;s own
          &ldquo;New conversation&rdquo; button calling <code>startNewThread()</code>.
        </P>
        <div className="mt-4">
          <TryIt
            prompts={["My codeword is PELICAN. Reply OK.", "(then) New Conversation → click the PELICAN row", "(then) reload the page → click the row again"]}
            expect="After the first reply a row named from your message appears. New Conversation shows the welcome screen; selecting the row replays both messages, also after a reload. Row ⋮ menu → Archive hides it; the filter toggle shows archived rows; Delete asks for confirmation and removes it."
            fail="A locked view with an Upgrade link instead of the list means the runtime reported no entitlement. A list stuck on “Loading threads…” means /threads or the realtime socket did not answer."
          />
        </div>
      </Panel>

      <Callout tone="premium" title="Requires CopilotKit Intelligence">
        Threads are stored in Intelligence. This repo uses the project key <code>CPK_INTELLIGENCE_API_KEY</code> from{" "}
        <code>frontend/.env.local</code>; no <code>COPILOTKIT_LICENSE_TOKEN</code> is set.
      </Callout>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/prebuilt-components/copilot-threads-drawer/demo-chat/page.tsx" region="doc" />
      </Panel>
      <Panel title="Runtime (Intelligence mode, one agent)">
        <SourceCode file="frontend/src/components/threads-streams/threads-runtime.ts" region="runtime" />
        <div className="mt-4">
          <SourceCode file="frontend/src/components/threads-streams/threads-provider.tsx" />
        </div>
      </Panel>

      <Discrepancies
        items={[
          <>The doc says that without a license token a self-hosted/OSS runtime shows a <strong>locked view</strong>. With only the cloud project key (no <code>COPILOTKIT_LICENSE_TOKEN</code>), <code>/info</code> reports <code>licenseStatus: &quot;unknown&quot;</code> and <code>runtimeEntitlements.status: &quot;unavailable&quot;</code> (<code>runtime_entitlements_unavailable</code>, retryable) — and the drawer is <strong>not</strong> locked: the list, switching, archive and delete all work. That matches the doc&apos;s cloud-hosted paragraph (the project key is the credential).</>,
          <>Doc layout is <code>{`<div style={{ display: "flex", height: "100dvh" }}>`}</code> with bare children. Inside the harness frame the height is <code>100%</code>, and the chat column needs <code>minWidth: 0</code> or it collapses beside the drawer.</>,
          <>Doc wraps the page in <code>{`<CopilotKitProvider runtimeUrl="/api/copilotkit">`}</code>; here a nested <code>&lt;CopilotKit&gt;</code> points at <code>/api/copilotkit-threads</code> with agent <code>threads-agent</code> so the Intelligence runtime advertises one agent.</>,
          <>Rename is not in the drawer&apos;s row menu (as the doc says) — see Headless Threads.</>,
        ]}
      />
    </>
  );
}
