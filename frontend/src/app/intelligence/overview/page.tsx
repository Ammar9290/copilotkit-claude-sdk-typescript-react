import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/overview"
      about={<><p>The landing page for CopilotKit Intelligence: a hosted layer that adds AG-UI Streams (persistent threads), User Memory, Automatic Learning, Channels and Product Analytics to an existing app without changing the frontend or agent. It points to the quickstart, the import guides and the two hosting choices.</p><p>Nothing here runs by itself. Each feature it lists has its own route in this harness.</p></>}
      premium={<>Every feature on the page needs a CopilotKit Intelligence project (cloud key or self-hosted license). This harness has a cloud Developer-plan key, so the cloud features are tested live on the routes below.</>}
      related={[{"href": "/intelligence/quickstart", "label": "Quickstart"}, {"href": "/intelligence/memories", "label": "User Memories"}, {"href": "/learning", "label": "Automatic Learning"}, {"href": "/intelligence/capture-interactions", "label": "Trajectories"}]}
    />
  );
}
