"use client";

/**
 * User Memories — the doc's `useMemories()` list next to a chat with an agent
 * that receives `save_memory` / `recall_memory` / `forget_memory` from the
 * runtime's `memory.access` policy.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/memories
 */
import { CopilotChat, useMemories } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { IntelligenceProvider } from "@/components/intelligence/intelligence-provider";

import { MemoryList } from "../memory-list";

// Harness glue: surfaces the hook fields the doc describes but its sample
// does not render, so a tester can see the realtime state.
function MemoryStatus() {
  const { memories, realtimeStatus, error } = useMemories();
  return (
    <p className="text-xs text-slate-500" data-testid="memory-status">
      {memories.length} memories · realtime: <code data-testid="memory-realtime">{realtimeStatus}</code>
      {error && <span className="ml-2 text-rose-600">error: {error.message}</span>}
    </p>
  );
}

// Harness glue: `addMemory` from the same hook (documented in its type, not
// shown on the page), so the list can be exercised even when the agent run
// receives no save_memory tool (see the notes page).
function AddMemory() {
  const { addMemory, isAvailable } = useMemories();
  const [text, setText] = useState("");
  if (!isAvailable) return null;
  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        void addMemory({ content: text.trim(), kind: "operational" }).then(() => setText(""));
      }}
    >
      <input
        data-testid="memory-add-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Save a memory from the browser"
        className="min-w-0 flex-1 rounded border px-2 py-1 text-xs"
      />
      <button type="submit" data-testid="memory-add">Save</button>
    </form>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/intelligence/memories" subtitle="useMemories() + agent memory tools">
      <IntelligenceProvider>
        <div className="grid h-full grid-cols-1 md:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-h-0">
            <CopilotChat agentId="intelligence-agent" className="h-full" />
          </div>
          <aside className="min-h-0 overflow-auto border-l border-slate-200 p-4 text-sm dark:border-slate-800 [&_button]:ml-2 [&_button]:rounded [&_button]:border [&_button]:px-2 [&_button]:text-xs [&_li]:py-1.5">
            <h2 className="mb-1 font-semibold">Your memories</h2>
            <MemoryStatus />
            <div className="mt-3">
              <MemoryList />
            </div>
            <AddMemory />
          </aside>
        </div>
      </IntelligenceProvider>
    </DemoFrame>
  );
}
