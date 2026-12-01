import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/plans"
      about={<><p>The plan ladder: <b>Developer</b> (free, one seat, AG-UI Streams, User Memory, Automatic Learning, a limited Product Analytics trial), then <b>Pro</b>, <b>Team</b>, <b>Team Self-hosted</b> and <b>Enterprise</b>. Full analytics is Enterprise-only, and Trajectories are early access.</p><p>For comparison, the <code>/api/copilotkit-intelligence/info</code> response for this harness&apos;s project lists its entitlement: <code>analytics: true</code>, <code>self_learning: true</code>, <code>memory: false</code>, <code>managed_channels.max_channels: 0</code>, <code>threads.retention_hours: 72</code>, <code>threads.max_count: 200</code>.</p></>}
      premium={<>Changing plans needs a CopilotKit account owner in the web app. Nothing to test locally.</>}
      discrepancies={[
        <>The doc says Developer includes User Memory, but the runtime entitlement reports <code>memory: false</code>. Memory still works in practice (see User Memories).</>,
      ]}
    />
  );
}
