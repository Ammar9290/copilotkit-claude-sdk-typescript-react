import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/trajectories-reference"
      about={<><p>API reference for capture: the <code>learning</code> provider prop (<code>autoStart</code>, <code>trajectoryId</code>, <code>capture</code>, <code>ignoreUrls</code>, <code>beforeSend</code>, <code>appVersion</code>, <code>onError</code>), the Core methods (<code>trajectoryId</code>, <code>startTrajectory()</code>, <code>stopTrajectory()</code>, <code>emitTrajectoryEvent()</code>), every capture error code, and the server option <code>getTrajectoryLearningContainerIds</code>.</p></>}
      files={["frontend/src/app/intelligence/capture-interactions/capture-controls.tsx", "frontend/src/components/intelligence/trajectory-status.tsx"]}
      discrepancies={[
        <><code>onTrajectoryChanged</code> is documented as a subscriber callback. TrajectoryStatus uses it through <code>copilotkit.subscribe()</code>, and it type-checks against @copilotkit/core 1.89.</>,
      ]}
      related={[{"href": "/intelligence/capture-interactions", "label": "Capture interactions"}]}
    />
  );
}
