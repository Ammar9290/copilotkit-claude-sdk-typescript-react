// Doc sample verbatim ("Wire definitions and renderers into a catalog"):
// https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/dynamic-schema#wire-definitions-and-renderers-into-a-catalog
import { createCatalog } from "@copilotkit/a2ui-renderer";

import { myDefinitions } from "./definitions";
import { myRenderers } from "./renderers";

export const myCatalog = createCatalog(myDefinitions, myRenderers, {
  catalogId: "declarative-gen-ui-catalog",
  includeBasicCatalog: true,
});
