/**
 * The Adopt from A2UI page's "Before" code and its "Use 1.0 with the React a2ui renderer" snippets,
 * as published. They describe the app before the migration (the a2ui renderer on the v1 provider and
 * a runtime `a2ui` option), so nothing mounts them: the demo runs the "After" setup. The A2UI page's
 * own route (/generative-ui/a2ui) runs the a2ui renderer in this repo.
 */
import { z } from "zod"; // ADDED: import not shown

// "Use 1.0 with the React a2ui renderer":
import { basicCatalogV1 } from "@copilotkit/a2ui-renderer";
export const v1Provider = (
<CopilotKit runtimeUrl="/api/copilotkit" a2ui={{ catalog: basicCatalogV1 }}>
  {/* Your app */}
</CopilotKit>
);

import {
  createCatalog,
  DynamicStringSchemaV1,
} from "@copilotkit/a2ui-renderer";

const myCatalog = createCatalog(
  { Greeting: { props: z.object({ name: DynamicStringSchemaV1 }) } },
  { Greeting: ({ props }) => <p>Hello {props.name}</p> },
  {
    catalogId: "acme/greetings@1",
    protocolVersion: "1.0",
    includeBasicCatalog: true,
  },
);

// "Before and after", Before:
import { CopilotKit } from "@copilotkit/react-core"; // ADDED: import not shown
export const before = (
<CopilotKit runtimeUrl="/api/copilotkit" a2ui={{ catalog: myCatalog }}>
</CopilotKit>
);
