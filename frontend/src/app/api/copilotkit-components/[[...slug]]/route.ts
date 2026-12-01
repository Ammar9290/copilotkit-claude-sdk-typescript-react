/**
 * Runtime for /generative-ui/components — the page's step 2 ("Add the runtime
 * and an agent", React tab), as published, inside `#region doc`.
 * https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/components#add-the-runtime-and-an-agent
 *
 * Harness glue, outside the region:
 *  - basePath is `/api/copilotkit-components` instead of `/api/copilotkit`
 *    (the shared runtime already owns that path);
 *  - a second agent, `gen-ui-components`, is the Claude Agent SDK agent for
 *    the page's "Already have CopilotKit running? Do step 3 only" path. Same
 *    runtime, no generative-UI option: the runtime adds `render_ui` + the
 *    guide whenever the provider sends a catalog.
 */
import { HttpAgent } from "@ag-ui/client";

import { AGENT_URL } from "@/lib/agents";
import { COMPONENTS_AGENT_ID } from "@/lib/agents/genui-declarative";

// #region doc
import { chat } from "@tanstack/ai";
import { openaiText } from "@tanstack/ai-openai";
import {
  BuiltInAgent,
  convertInputToTanStackAI,
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";

const agent = new BuiltInAgent({
  type: "tanstack",
  factory: ({ input, abortController }) => {
    const { messages, systemPrompts, tools } = convertInputToTanStackAI(input);
    // DOC DISCREPANCY (README §9): the installed @tanstack/ai types make
    // `threadId` required on chat() options; the doc sample passes none. It is
    // not only a type error: every run fails at runtime with
    // "chat() needs a threadId. Pass a non-empty string…". Kept verbatim.
    // @ts-expect-error doc code kept verbatim (broken as published)
    return chat({
      adapter: openaiText("gpt-6-luna"),
      messages,
      systemPrompts: [
        "You are a helpful assistant. When a visual answer helps, render it with generative UI.",
        ...systemPrompts,
      ],
      tools,
      abortController,
    });
  },
});

const runtime = new CopilotRuntime({
  agents: {
    default: agent,
    // Harness glue: the Claude agent for "step 3 only".
    // HttpAgent typing: @ag-ui/client 1.0.2 (doc pin) vs 1.0.5 (runtime) — type-only, works at runtime.
    // @ts-expect-error see README §9
    [COMPONENTS_AGENT_ID]: new HttpAgent({ url: `${AGENT_URL}/${COMPONENTS_AGENT_ID}` }),
  },
  runner: new InMemoryAgentRunner(),
});

const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit-components" });

export const GET = handler;
export const POST = handler;
// #endregion doc
