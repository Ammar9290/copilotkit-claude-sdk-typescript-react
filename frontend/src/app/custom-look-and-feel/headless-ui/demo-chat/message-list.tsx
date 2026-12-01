"use client";

/**
 * DOC "The MessageList component" — headless-complete/chat/message-list.tsx.
 * The page publishes it as fragments (hooks + index, per-role dispatch); they
 * are joined here verbatim. The function signature, imports and
 * `ActivityWrapper` are HARNESS (referenced, never shown).
 */
import type { Message } from "@ag-ui/core";
import {
  useRenderActivityMessage,
  useRenderToolCall,
} from "@copilotkit/react-core/v2";
import { useMemo, type ReactNode } from "react";

import { AssistantBubble, UserBubble } from "./message-assistant";
import type { ToolResult } from "./ui-shims";

// HARNESS
function ActivityWrapper({ children }: { children: ReactNode }) {
  return (
    <div data-testid="headless-activity" className="w-full rounded-lg border p-2">
      {children}
    </div>
  );
}

export function MessageList({ messages }: { messages: Message[] }) {
  // #region hooks
  const renderToolCall = useRenderToolCall();
  const { renderActivityMessage } = useRenderActivityMessage();

  // Index tool results by their originating tool-call id so each tool-call
  // card can hand the matching ToolMessage to `useRenderToolCall`.
  // Without this the renderer can't see a result and the card stays in the
  // "in-progress" state forever.
  const toolMessagesByCallId = useMemo(() => {
    const map = new Map<string, ToolResult>();
    for (const m of messages) {
      if (m.role === "tool" && "toolCallId" in m && m.toolCallId) {
        map.set(m.toolCallId, m);
      }
    }
    return map;
  }, [messages]);
  // #endregion hooks

  return (
    <>
      {/* #region dispatch */}
      {messages.map((m) => {
        if (m.role === "user") {
          // Cast through the local input shape — UserBubble accepts a
          // simplified version of the ag-ui content union.
          return (
            <UserBubble
              key={m.id}
              content={m.content as Parameters<typeof UserBubble>[0]["content"]}
            />
          );
        }

        if (m.role === "assistant") {
          const toolCalls =
            "toolCalls" in m && Array.isArray(m.toolCalls) ? m.toolCalls : [];
          return (
            <AssistantBubble
              key={m.id}
              content={typeof m.content === "string" ? m.content : undefined}
            >
              {toolCalls.map((tc) => {
                const toolMessage = toolMessagesByCallId.get(tc.id);
                const node = renderToolCall({
                  toolCall: tc,
                  toolMessage,
                });
                return node ? <div key={tc.id}>{node}</div> : null;
              })}
            </AssistantBubble>
          );
        }

        if (m.role === "activity") {
          const node = renderActivityMessage(m);
          if (!node) return null;
          return <ActivityWrapper key={m.id}>{node}</ActivityWrapper>;
        }

        return null;
      })}
      {/* #endregion dispatch */}
    </>
  );
}
