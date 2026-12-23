"use client";

import { CopilotChat } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

import { FixedSchemaProvider } from "../_demo/page";

/**
 * Chrome-free surface for /generative-ui/a2ui/fixed-schema: the page's provider (catalog on
 * `a2ui={{ catalog }}`) around a plain chat on the page's `a2ui-fixed-schema` agent, whose backend tool
 * `display_flight` returns the fixed schema's A2UI operations.
 */
export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/a2ui/fixed-schema" subtitle="a2ui-fixed-schema · /api/copilotkit-a2ui-fixed-schema">
      <FixedSchemaProvider>
        <CopilotChat agentId="a2ui-fixed-schema" className="h-full" />
      </FixedSchemaProvider>
    </DemoFrame>
  );
}
