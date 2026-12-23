"use client";

/**
 * ADDED: the page's provider snippet imports `{ Chat } from "./chat"` and never shows it ("use your own chat
 * in place of the demo's `Chat` component"). The smallest chat: CopilotChat on the page's agent.
 */
import { CopilotChat } from "@copilotkit/react-core/v2";

export function Chat() {
  return <CopilotChat agentId="declarative-gen-ui" className="h-full" />;
}
