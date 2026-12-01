/**
 * Nav entries for the "chat-custom" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Chat · Custom Look and Feel",
    routes: [
      {
        path: "/custom-look-and-feel/css",
        title: "CSS Customization",
        docPath: "/claude-sdk-typescript/custom-look-and-feel/css",
        summary:
          "Re-tints the v2 chat with the shadcn tokens on [data-copilotkit], restyles the user bubble through .copilotKit* classes, and swaps copy with labels.",
        status: "working",
        statusNote:
          "Verified in the browser: --primary #c44a1f and --radius 0 on [data-copilotkit], a mono user bubble with a copper 2px left rule and a → marker, .copilotKitMessages padded 32px in the serif stack, and the custom placeholder. The --halcyon-* palette the token block reads is not published on the page, so the harness defines it.",
        hasDemo: true,
        agentId: "chat-customization-css",
      },
      {
        path: "/custom-look-and-feel/slots",
        title: "Slots (Subcomponents)",
        docPath: "/claude-sdk-typescript/custom-look-and-feel/slots",
        summary:
          "Overrides chat sub-components at all three levels — class strings, prop objects and whole components — including nested assistant-message slots.",
        status: "working",
        statusNote:
          "All six variants verified in the browser. The page's props-override sample fails tsc: '\"data-testid\"' does not exist in the messageView slot type (TS2353). It is kept behind @ts-expect-error, and the attribute IS applied at runtime.",
        hasDemo: true,
        agentId: "chat-slots",
      },
      {
        path: "/custom-look-and-feel/markdown",
        title: "Markdown Rendering",
        docPath: "/claude-sdk-typescript/custom-look-and-feel/markdown",
        summary:
          "The assistantMessage.markdownRenderer slot: a Streamdown components map for single tags, a class string for the block, and a full renderer swap.",
        status: "working",
        statusNote:
          "Verified: a.my-link keeps target=_blank rel=noopener noreferrer with no node attribute, h2.my-heading, <reference-chip> stripped to its text, <kbd> kept, the class string applied, and the PlainText swap shows raw markdown. The custom-tag key is rejected by tsc, as the page says.",
        hasDemo: true,
        agentId: "markdown-rendering",
      },
      {
        path: "/custom-look-and-feel/headless-ui",
        title: "Headless UI",
        docPath: "/claude-sdk-typescript/custom-look-and-feel/headless-ui",
        summary:
          "Two chats with no CopilotKit chrome: a text-only one over useAgent + useCopilotKit, and a complete one that renders tool calls through useRenderToolCall.",
        status: "working",
        statusNote:
          "Verified: the simple chat replies, and in the complete chat the get_weather card renders inside AssistantBubble, reaches status complete, and is followed by a summary. The page imports react-markdown without saying to install it (the transitive 8.0.7 fails tsc on React 19; installing v10 fixes it), and splitContent's part.source fails against Attachment.source. Both are type-only. The weather tool and helpers are unpublished (harness).",
        hasDemo: true,
        agentId: "headless-complete",
      },
      {
        path: "/custom-look-and-feel/reasoning-messages",
        title: "Reasoning Messages",
        docPath: "/claude-sdk-typescript/custom-look-and-feel/reasoning-messages",
        summary:
          "Claude's thinking stream in the built-in reasoning card, then with custom header/content sub-slots, a fully custom block and render-prop children.",
        status: "partial",
        statusNote:
          "All four variants render Claude's reasoning (default card, 🧠/💡 sub-slot header with Show/Hide, ReasoningBlock, render-prop box) — but ONLY because the agents pass thinking {type:'adaptive', display:'summarized'}. Zero-config, adapter 0.0.6 emits REASONING_* events with no content (display defaults to omitted). Adaptive thinking also skips some turns. The doc's CustomHeader spreads elapsedSeconds onto <button> (a React unknown-prop warning).",
        hasDemo: true,
        agentId: "reasoning-default",
        nestedProvider: true,
      },
    ],
  },
  {
    title: "Chat · Input & Reasoning",
    routes: [
      {
        path: "/multimodal-attachments",
        title: "Multimodal Attachments",
        docPath: "/claude-sdk-typescript/multimodal-attachments",
        summary:
          "CopilotChat with attachments enabled: files become AG-UI content parts that the Claude adapter forwards as image/document blocks.",
        status: "working",
        statusNote:
          "Verified: the PNG reaches the agent as [{type:text},{type:image,source:data,mimeType:image/png}], Claude answers 'a solid red square', and a .txt file fires onUploadFailed [invalid-type]. The page's onError sample fails tsc (the event is a union with the div's DOM onError).",
        hasDemo: true,
        agentId: "multimodal-attachments",
      },
      {
        path: "/voice",
        title: "Voice",
        docPath: "/claude-sdk-typescript/voice",
        summary:
          "A second runtime with an OpenAI TranscriptionService, so /info advertises transcription and the composer grows a mic button; plus the doc's sample-audio button.",
        status: "working",
        statusNote:
          "Verified: /info has audioFileTranscriptionEnabled:true, the mic button renders, the sample button fills the composer and the reply streams, and a mic recording (Chromium fake device playing a TTS WAV) is transcribed by Whisper into the composer. createClaudeHttpAgent is unpublished (local stand-in). Runtime bug: a too-short clip is reported as audio_too_long.",
        hasDemo: true,
        agentId: "voice-demo",
        nestedProvider: true,
      },
      {
        path: "/generative-ui/reasoning",
        title: "Reasoning",
        docPath: "/claude-sdk-typescript/generative-ui/reasoning",
        summary:
          "Replaces the whole reasoning card with the doc's ReasoningBlock through messageView.reasoningMessage, next to the zero-config default card.",
        status: "partial",
        statusNote:
          "Verified: ReasoningBlock shows 'Thinking…' with the streaming text, then 'Agent reasoning'. The default tab shows the built-in 'Thought for a few seconds' card. Needs the harness thinking display option, same as Reasoning Messages.",
        hasDemo: true,
        agentId: "reasoning-custom",
        nestedProvider: true,
      },
    ],
  },
];
