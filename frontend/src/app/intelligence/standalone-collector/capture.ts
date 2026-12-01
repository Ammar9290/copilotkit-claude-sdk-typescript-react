// Doc: https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/standalone-collector#create-a-collector-and-start-it
// `src/capture.ts` verbatim except the sink URL (harness glue: the doc's
// "/api/learning-events" lives inside this route folder here). The demo
// imports this module dynamically in the browser, because the doc's
// module-level `start()` must not run during server rendering.
// #region doc
import { createCollector, httpSink } from "@copilotkit/learning";

export const collector = createCollector({
  sink: httpSink("/intelligence/standalone-collector/learning-events"), // doc: "/api/learning-events"
});

collector.start({ trajectoryId: crypto.randomUUID() });
// #endregion doc
