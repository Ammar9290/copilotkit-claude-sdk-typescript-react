import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/webmcp" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A single frontend tool, <code>searchOrders</code>, serving two kinds
          of caller. <code>useFrontendTool(&#123; webmcp: &#123; annotations &#125; &#125;)</code>{" "}
          keeps it available to the CopilotKit agent as usual. It also
          mirrors the tool&apos;s name, description, JSON Schema,
          annotations and handler onto <code>document.modelContext</code>,
          where a WebMCP browser agent can find and call it with no runtime
          involved.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["(inspector panel) Call as a browser agent, status = open", "Which of my orders are still open?", "(Load webmcp.ts)"]}
            expect="The inspector lists searchOrders with its inputSchema (status enum) and readOnlyHint: true. A direct call returns ORD-1001 and ORD-1004, without touching the network. The chat agent calls the SAME handler (the handler log gains an entry) and names those orders. Loading the core-only webmcp.ts gets its duplicate searchOrders rejected by the model context."
            fail="The inspector says “Nothing registered”: CopilotKit didn't mirror the tool, so check that the description is set and that webmcp is enabled."
          />
        </div>
      </Panel>

      <Callout tone="warn" title="Real WebMCP isn't available in this test browser">
        Native <code>document.modelContext</code> needs Chrome 149+ with the
        origin trial or <code>chrome://flags/#enable-webmcp-testing</code>.
        When it&apos;s missing, the demo installs a labelled test double that
        implements exactly the <code>registerTool(tool, &#123; signal &#125;)</code>{" "}
        contract <code>@copilotkit/core</code> uses, and acts as the Model
        Context Tool Inspector. In a WebMCP-enabled Chrome the double stays
        out of the way. The double proves what CopilotKit sends to the API;
        it can&apos;t prove that a real browser agent picks the tool.
      </Callout>

      <Panel title="Doc code">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/webmcp/OrderSearch.tsx" },
            { file: "frontend/src/app/webmcp/webmcp.ts" },
          ]}
        />
      </Panel>

      <Panel title="Harness">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/webmcp/orders.ts" },
            { file: "frontend/src/app/webmcp/model-context-double.ts" },
            { file: "frontend/src/app/webmcp/demo-chat/page.tsx" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <div className="space-y-3">
          <Callout tone="info" title="searchOrders is never defined">
            Both samples call <code>searchOrders(status)</code>. A
            deterministic in-memory version lives in <code>orders.ts</code>.
          </Callout>
          <Callout tone="info" title="Two cores, one page">
            The doc&apos;s <code>webmcp.ts</code> creates its own{" "}
            <code>CopilotKitCore</code>. If you load it on a page where the
            React provider already exposes <code>searchOrders</code>, the model
            context rejects the second registration as a duplicate name, and{" "}
            <code>WebMCPRegistry</code> logs a warning instead of throwing. The
            doc&apos;s &quot;exposes the first one&quot; note covers tools
            within one core; across cores, the browser API decides.
          </Callout>
        </div>
      </Panel>
    </>
  );
}
