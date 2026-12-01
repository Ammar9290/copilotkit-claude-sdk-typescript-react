import { Notes } from "@/components/backend-runtime/notes";

export default function Page() {
  return (
    <Notes
      path="/backend/custom-agent"
      what={
        <>
          <p>
            Factory mode: <code>BuiltInAgent</code> runs a function you give it and turns the stream it returns into
            AG-UI events. Every sample on the page — Quick Start (AI SDK, TanStack AI, custom generator), the async
            factory, With Tools, With Reasoning, With System Prompt / Context / State, With forwardedProps — is one
            agent on <code>/api/copilotkit-custom-agent</code>. Pick one in the demo; the provider carries the doc&apos;s{" "}
            <code>properties={"{{ model, temperature }}"}</code>, plus a frontend tool and a context entry so the tool and
            context samples have inputs.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Say hello in five words.", "Highlight the city Lisbon. (With Tools · AI SDK)", "Think it through: is 391 prime? (Reasoning · AI SDK)"],
        expect:
          "AI SDK samples stream a reply; the tools sample calls highlightCity and the badge shows Lisbon; the reasoning sample emits REASONING_* events with content; the custom samples stream the mock LLM text / the fixed getWeather tool events.",
        fail: "RUN_STARTED followed by RUN_ERROR in the event list — the error text is the doc sample's failure (see below).",
      }}
      sources={[
        { file: "frontend/src/app/backend/custom-agent/agents.ts" },
        { file: "frontend/src/app/api/copilotkit-custom-agent/[[...slug]]/route.ts" },
        { file: "frontend/src/app/api/copilotkit-custom-agent-llm/route.ts" },
        { file: "frontend/src/app/backend/custom-agent/demo-chat/page.tsx", region: "provider" },
      ]}
      discrepancies={[
        <>
          <b>Every TanStack AI sample fails at runtime</b> (Quick Start, With Tools, Reasoning, Context, forwardedProps):{" "}
          <code>RUN_ERROR: chat() needs a threadId. Pass a non-empty string, for example the id of the conversation.</code>{" "}
          — <code>@tanstack/ai</code> 1.7 requires <code>threadId</code> and the doc&apos;s <code>chat({"{ … }"})</code>{" "}
          calls omit it (also TS2345).
        </>,
        <>
          <b>AI SDK &quot;With System Prompt, Context, and State&quot; fails</b>:{" "}
          <code>AI_InvalidPromptError: System messages are not allowed in the prompt or messages fields. Use the instructions option instead.</code>{" "}
          — the doc&apos;s <code>messages.unshift({"{ role: \"system\", … }"})</code> is rejected by <code>ai</code> 7.
        </>,
        <>
          Async factory: <code>openai(&quot;gpt-6-luna&quot;, {"{ apiKey }"})</code> is TS2554 (one argument in{" "}
          <code>@ai-sdk/openai</code> 4.x; the key is silently ignored at runtime), and the sample&apos;s{" "}
          <code>...</code> and <code>getApiKeyFromVault()</code> are left to the reader.
        </>,
        <>
          With Tools · AI SDK: <code>convertToolsToVercelAITools</code> returns the runtime&apos;s nested{" "}
          <code>ai</code> ToolSet type, not assignable to the app&apos;s <code>streamText({"{ tools }"})</code> (TS2322,
          duplicate <code>ai</code> copies). Runs fine.
        </>,
        <>
          TanStack reasoning: <code>modelOptions.thinking</code> is not a known option in{" "}
          <code>@tanstack/ai-anthropic</code> 1.2 (TS2353).
        </>,
        <>
          Custom tab: the doc fetches <code>https://your-llm-api.com/chat</code>; a local mock LLM route stands in.
          Each sample exports <code>default handler</code> from its own <code>src/copilotkit.ts</code>; here they share
          one Next route.
        </>,
      ]}
    />
  );
}
