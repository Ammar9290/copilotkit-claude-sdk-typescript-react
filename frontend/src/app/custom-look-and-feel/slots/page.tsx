import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/custom-look-and-feel/slots" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          The demo has one tab per section of the page. The first tab is the
          page&apos;s <code>chat-slots</code> demo: a custom welcome screen, a
          wrapped assistant message and a replaced input disclaimer. The other
          tabs run the page&apos;s Tailwind-class, props-override,
          custom-messageView, nested-slot and labels samples, each on a fresh{" "}
          <code>&lt;CopilotChat&gt;</code>.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Say hi in five words."]}
            expect="Before sending: an orange gradient “welcomeScreen slot” card with the composer under it. After: the reply is inside a violet “assistantMessage slot” card, and a teal “disclaimer slot — still overridden” pill stays below the input. Then click through the tabs: grey message list + blue input border, a plain text-aligned custom view, green userMessage bubbles with a dashed “toolbar slot”, and the custom placeholder/disclaimer text."
            fail="Default welcome text or plain assistant bubbles mean the slot props were ignored."
          />
        </div>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/custom-look-and-feel/slots/demo-chat/page.tsx" },
            { file: "frontend/src/app/custom-look-and-feel/slots/demo-chat/slot-overrides.tsx" },
            { file: "backend/src/agents/chat-custom.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The page shows the same <code>slot-overrides.tsx</code> extract three
            times, growing each time. The three components it wires
            (<code>CustomWelcomeScreen</code>, <code>CustomAssistantMessage</code>,{" "}
            <code>CustomDisclaimer</code>) are only <code>declare</code>d, never
            published. The harness writes minimal bodies for them.
          </li>
          <li>
            The &quot;Props Override&quot; sample does not type-check in 1.89:{" "}
            <code>&quot;data-testid&quot;</code> is not a known property of the{" "}
            <code>messageView</code> slot type (TS2353). It is kept as published
            behind <code>@ts-expect-error</code>. At runtime the attribute IS
            applied (<code>[data-testid=&quot;message-view&quot;]</code> found in
            the DOM), so this is a type-only gap.
          </li>
          <li>
            The nested-slot sample uses <code>CustomToolbar</code>,{" "}
            <code>CustomCopyButton</code> and <code>CustomUserMessage</code>{" "}
            without defining them. The harness writes tagged stand-ins. The
            inline <code>copyButton</code> sample from &quot;One toolbar
            button&quot; is used as published.
          </li>
          <li>
            A custom <code>userMessage</code> needs the cast the page recommends
            for custom components (<code>as unknown as typeof CopilotChatUserMessage</code>).
            Without it the nested sample does not compile.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
