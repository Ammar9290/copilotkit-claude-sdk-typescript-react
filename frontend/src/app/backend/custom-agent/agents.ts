/**
 * Every `BuiltInAgent` factory-mode sample on
 * https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-agent
 * — one constant per doc tab, each body verbatim inside its `#region`.
 *
 * Harness glue (only):
 *  - the doc puts each sample in its own `src/copilotkit.ts`; here they are
 *    named constants registered side by side on `/api/copilotkit-custom-agent`;
 *  - the Custom tab's `https://your-llm-api.com/chat` points at a local mock
 *    LLM route that streams plain text (`/api/copilotkit-custom-agent-llm`);
 *  - the async-factory sample's `getApiKeyFromVault()` is defined below, and its
 *    `openai("gpt-6-luna", { apiKey })` + `...` are completed (see notes page).
 */
import {
  BuiltInAgent,
  convertInputToTanStackAI,
  convertMessagesToVercelAISDKMessages,
  convertToolsToVercelAITools,
} from "@copilotkit/runtime/v2";
import { EventType, type BaseEvent } from "@ag-ui/client";
import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { chat, toolDefinition } from "@tanstack/ai";
import { anthropicText } from "@tanstack/ai-anthropic";
import { openaiText } from "@tanstack/ai-openai";
import { streamText } from "ai";
import { z } from "zod";

const MOCK_LLM_URL = `http://localhost:${process.env.PORT ?? 3370}/api/copilotkit-custom-agent-llm`; // CHANGED: was ?? 3000; this harness serves on 3370 (QA-RULES §4)

// #region aisdk-quickstart
const aisdkQuickstart = new BuiltInAgent({
  type: "aisdk",
  factory: ({ input, abortSignal }) =>
    streamText({
      model: openai("gpt-6-luna"),
      messages: convertMessagesToVercelAISDKMessages(input.messages),
      abortSignal,
    }),
});
// #endregion aisdk-quickstart

// #region tanstack-quickstart
const tanstackQuickstart = new BuiltInAgent({
  type: "tanstack",
  factory: ({ input, abortController }) => {
    const { messages, systemPrompts } = convertInputToTanStackAI(input);
    // @ts-expect-error DOC DISCREPANCY (README §9): TS2345 — @tanstack/ai 1.7 `chat()` requires `threadId`; the doc's call omits it
    return chat({
      adapter: openaiText("gpt-6-luna"),
      messages,
      systemPrompts,
      abortController,
    });
  },
});
// #endregion tanstack-quickstart

// #region custom-quickstart
const customQuickstart = new BuiltInAgent({
  type: "custom",
  factory: async function* ({ input, abortSignal }) {
    const response = await fetch(MOCK_LLM_URL /* doc: "https://your-llm-api.com/chat" */, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: input.messages }),
      signal: abortSignal,
    });

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    const messageId = crypto.randomUUID();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      yield {
        type: EventType.TEXT_MESSAGE_CHUNK,
        role: "assistant",
        messageId,
        delta: decoder.decode(value),
      } as BaseEvent;
    }
  },
});
// #endregion custom-quickstart

// #region async-factory
/** Harness: the doc calls this without defining it. */
async function getApiKeyFromVault() {
  return process.env.OPENAI_API_KEY!;
}
const asyncFactory = new BuiltInAgent({
  type: "aisdk",
  factory: async ({ input, abortSignal }) => {
    const apiKey = await getApiKeyFromVault();
    return streamText({
      // @ts-expect-error DOC DISCREPANCY (README §9): TS2554 — `openai(modelId)` takes one argument in @ai-sdk/openai 4.x; the doc passes `{ apiKey }`
      model: openai("gpt-6-luna", { apiKey }),
      messages: convertMessagesToVercelAISDKMessages(input.messages), // doc: `...`
      abortSignal,
    });
  },
});
// #endregion async-factory

// #region aisdk-tools
const aisdkTools = new BuiltInAgent({
  type: "aisdk",
  factory: ({ input, abortSignal }) => {
    const tools = convertToolsToVercelAITools(input.tools);
    return streamText({
      model: openai("gpt-6-luna"),
      messages: convertMessagesToVercelAISDKMessages(input.messages),
      // @ts-expect-error DOC DISCREPANCY (README §9): TS2322 — `convertToolsToVercelAITools` returns the runtime's nested `ai` ToolSet, not the app's `ai` ToolSet
      tools,
      abortSignal,
    });
  },
});
// #endregion aisdk-tools

// #region tanstack-tools
const getWeather = toolDefinition({
  name: "getWeather",
  description: "Get the weather for a city",
  inputSchema: z.object({ city: z.string() }),
}).server(async ({ city }) => ({ temp: 72, city }));

const tanstackTools = new BuiltInAgent({
  type: "tanstack",
  factory: ({ input, abortController }) => {
    const { messages, systemPrompts, tools } = convertInputToTanStackAI(input);
    // @ts-expect-error DOC DISCREPANCY (README §9): TS2345 — @tanstack/ai 1.7 `chat()` requires `threadId`; the doc's call omits it
    return chat({
      adapter: openaiText("gpt-6-luna"),
      messages,
      systemPrompts,
      tools: [...tools, getWeather],
      abortController,
    });
  },
});
// #endregion tanstack-tools

// #region custom-tools
const customTools = new BuiltInAgent({
  type: "custom",
  factory: async function* ({ input }) {
    const messageId = crypto.randomUUID();
    const toolCallId = crypto.randomUUID();

    // The LLM decides to call a tool
    yield {
      type: EventType.TOOL_CALL_START,
      parentMessageId: messageId,
      toolCallId,
      toolCallName: "getWeather",
    } as BaseEvent;

    yield {
      type: EventType.TOOL_CALL_ARGS,
      toolCallId,
      delta: JSON.stringify({ city: "San Francisco" }),
    } as BaseEvent;

    yield {
      type: EventType.TOOL_CALL_END,
      toolCallId,
    } as BaseEvent;

    // Execute the tool and return the result
    yield {
      type: EventType.TOOL_CALL_RESULT,
      role: "tool",
      messageId: crypto.randomUUID(),
      toolCallId,
      content: JSON.stringify({ temp: 72, city: "San Francisco" }),
    } as BaseEvent;

    // Text response after the tool call
    yield {
      type: EventType.TEXT_MESSAGE_CHUNK,
      role: "assistant",
      messageId,
      delta: "The weather in San Francisco is 72°F.",
    } as BaseEvent;
  },
});
// #endregion custom-tools

// #region aisdk-reasoning
const aisdkReasoning = new BuiltInAgent({
  type: "aisdk",
  factory: ({ input, abortSignal }) =>
    streamText({
      model: anthropic("claude-sonnet-4-6"),
      providerOptions: {
        anthropic: {
          thinking: { type: "adaptive" },
          // `effort` replaces the fixed token budget used by the older
          // `{ type: "enabled", budgetTokens }` form.
          effort: "high",
        },
      },
      messages: convertMessagesToVercelAISDKMessages(input.messages),
      abortSignal,
    }),
});
// #endregion aisdk-reasoning

// #region tanstack-reasoning
const tanstackReasoning = new BuiltInAgent({
  type: "tanstack",
  factory: ({ input, abortController }) => {
    const { messages, systemPrompts } = convertInputToTanStackAI(input);
    return chat({
      adapter: anthropicText("claude-sonnet-4-6"),
      messages,
      systemPrompts,
      modelOptions: {
        // @ts-expect-error DOC DISCREPANCY (README §9): TS2353 — `thinking` is not a known Anthropic modelOption in @tanstack/ai-anthropic 1.2
        thinking: { type: "adaptive", display: "summarized" },
      },
      abortController,
    });
  },
});
// #endregion tanstack-reasoning

// #region aisdk-context
const aisdkContext = new BuiltInAgent({
  type: "aisdk",
  factory: ({ input, abortSignal }) => {
    const systemParts: string[] = ["You are a helpful assistant."];

    // Add context supplied by the frontend
    if (input.context?.length) {
      for (const ctx of input.context) {
        systemParts.push(`${ctx.description}:\n${ctx.value}`);
      }
    }

    // Add shared application state
    if (input.state && Object.keys(input.state).length > 0) {
      systemParts.push(
        `Application State:\n${JSON.stringify(input.state, null, 2)}`,
      );
    }

    const messages = convertMessagesToVercelAISDKMessages(input.messages);
    messages.unshift({ role: "system", content: systemParts.join("\n\n") });

    return streamText({
      model: openai("gpt-6-luna"),
      messages,
      abortSignal,
    });
  },
});
// #endregion aisdk-context

// #region tanstack-context
const tanstackContext = new BuiltInAgent({
  type: "tanstack",
  factory: ({ input, abortController }) => {
    // convertInputToTanStackAI automatically extracts system/developer messages,
    // context, and state into the systemPrompts array
    const { messages, systemPrompts } = convertInputToTanStackAI(input);

    // Add your own system prompt at the beginning
    systemPrompts.unshift("You are a helpful assistant.");

    // @ts-expect-error DOC DISCREPANCY (README §9): TS2345 — @tanstack/ai 1.7 `chat()` requires `threadId`; the doc's call omits it
    return chat({
      adapter: openaiText("gpt-6-luna"),
      messages,
      systemPrompts,
      abortController,
    });
  },
});
// #endregion tanstack-context

// #region aisdk-props
const aisdkProps = new BuiltInAgent({
  type: "aisdk",
  factory: ({ input, abortSignal }) => {
    const props = (input.forwardedProps ?? {}) as Record<string, unknown>;

    const model = props.model === "openai/gpt-6-luna"
      ? openai("gpt-6-luna")
      : openai("gpt-6-luna");

    const temperature =
      typeof props.temperature === "number" &&
      props.temperature >= 0 && props.temperature <= 1
        ? props.temperature
        : 0.7;

    return streamText({
      model,
      temperature,
      messages: convertMessagesToVercelAISDKMessages(input.messages),
      abortSignal,
    });
  },
});
// #endregion aisdk-props

// #region tanstack-props
const tanstackProps = new BuiltInAgent({
  type: "tanstack",
  factory: ({ input, abortController }) => {
    const props = (input.forwardedProps ?? {}) as Record<string, unknown>;
    const { messages, systemPrompts } = convertInputToTanStackAI(input);

    const adapter =
      props.model === "anthropic/claude-sonnet-4-6"
        ? anthropicText("claude-sonnet-4-6")
        : openaiText("gpt-6-luna");

    const modelOptions: Record<string, unknown> = {};
    if (
      typeof props.temperature === "number" &&
      props.temperature >= 0 && props.temperature <= 1
    )
      modelOptions.temperature = props.temperature;

    // @ts-expect-error DOC DISCREPANCY (README §9): TS2345 — @tanstack/ai 1.7 `chat()` requires `threadId`; the doc's call omits it
    return chat({
      adapter,
      messages,
      systemPrompts,
      modelOptions,
      abortController,
    });
  },
});
// #endregion tanstack-props

/** Runtime key → agent. Keys are harness names (one per doc tab). */
export const CUSTOM_AGENTS = {
  "aisdk-quickstart": aisdkQuickstart,
  "tanstack-quickstart": tanstackQuickstart,
  "custom-quickstart": customQuickstart,
  "async-factory": asyncFactory,
  "aisdk-tools": aisdkTools,
  "tanstack-tools": tanstackTools,
  "custom-tools": customTools,
  "aisdk-reasoning": aisdkReasoning,
  "tanstack-reasoning": tanstackReasoning,
  "aisdk-context": aisdkContext,
  "tanstack-context": tanstackContext,
  "aisdk-props": aisdkProps,
  "tanstack-props": tanstackProps,
};
