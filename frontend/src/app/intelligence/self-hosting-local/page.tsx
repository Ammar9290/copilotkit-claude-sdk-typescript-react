import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/self-hosting-local"
      about={<><p><code>npx copilotkit@latest local setup</code> runs the whole Intelligence stack in Docker on one machine. <code>local connect</code> then writes the local API and gateway URLs plus a project key into your app&apos;s <code>.env</code>. It is meant for evaluation, not production.</p></>}
      premium={<>Not runnable on this machine. The doc limits the preview to macOS with Docker Desktop (4 CPUs, 12 GiB, 40 GiB free) and says the CLI does not run on Windows. This harness runs on Windows 11. Docker 29.8 is installed, but that does not get past the OS check. The setup was not attempted.</>}
      samples={[
        { filename: "Terminal", language: "bash", code: "npx copilotkit@latest login\nnpx copilotkit@latest local setup\nnpx copilotkit@latest local connect --approve-connection\nnpx copilotkit@latest local login\nnpx copilotkit@latest local stop" },
      ]}
      discrepancies={[
        <>The Trajectories quickstart depends on this stack. Its demo here points at cloud Intelligence instead (see that route).</>,
      ]}
      related={[{"href": "/intelligence/trajectories-quickstart", "label": "Trajectories quickstart (cloud instead)"}]}
    />
  );
}
