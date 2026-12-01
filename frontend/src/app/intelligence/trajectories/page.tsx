import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/trajectories"
      about={<><p>A Trajectory records one session in the browser: clicks, form edits, page changes and network requests, sent to Intelligence and linked to any agent Threads from the same session. Trajectories become evidence for Automatic Learning only once they are assigned to a Learning Space. They are separate from User Memory.</p></>}
      premium={<>Early access: CopilotKit engineers enable Trajectories per project. The live attempts against this harness&apos;s cloud project are on the Quickstart and Capture interactions routes.</>}
      related={[{"href": "/intelligence/trajectories-quickstart", "label": "Quickstart"}, {"href": "/intelligence/capture-interactions", "label": "Capture interactions"}, {"href": "/intelligence/standalone-collector", "label": "Standalone collector"}]}
    />
  );
}
