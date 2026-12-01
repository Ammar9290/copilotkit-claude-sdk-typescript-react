"use client";

/**
 * HARNESS: the doc renders `<VoiceChat />` — "a demo wrapper around
 * <CopilotChat /> and a sample-audio button" — without publishing it. This is
 * that wrapper, built from the page's own description: the sample text is
 * dropped into `[data-testid="copilot-chat-textarea"]` with the native value
 * setter plus a synthetic `input` event so React's managed state updates.
 */
import { CopilotChat } from "@copilotkit/react-core/v2";

import { SampleAudioButton } from "./sample-audio-button";

const SAMPLE_TEXT = "What is the weather in Tokyo?";

function insertIntoComposer(text: string) {
  const el = document.querySelector<HTMLTextAreaElement>(
    '[data-testid="copilot-chat-textarea"]',
  );
  if (!el) return;
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    "value",
  )?.set;
  setter?.call(el, text);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.focus();
}

export function VoiceChat() {
  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col">
      <div className="shrink-0 border-b border-slate-200 px-4 py-2 dark:border-slate-800">
        <SampleAudioButton onTranscribed={insertIntoComposer} sampleText={SAMPLE_TEXT} />
      </div>
      <div className="min-h-0 flex-1">
        <CopilotChat agentId="voice-demo" />
      </div>
    </div>
  );
}
