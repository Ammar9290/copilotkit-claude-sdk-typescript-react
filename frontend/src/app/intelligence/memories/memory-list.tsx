"use client";
// Doc: https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/memories#react
// `components/memory-list.tsx` verbatim, plus data-testids (harness glue).
// #region doc
import { useMemories } from "@copilotkit/react-core/v2";

export function MemoryList() {
  const { memories, isLoading, isAvailable, removeMemory } = useMemories();

  if (!isAvailable) return <p data-testid="memories-unavailable">Memory is not available for this runtime.</p>;
  if (isLoading) return <p>Loading memories…</p>;

  return (
    <ul data-testid="memory-list">
      {memories.map((memory) => (
        <li key={memory.id} data-testid="memory-item">
          {memory.content}
          <button type="button" onClick={() => void removeMemory(memory.id)}>
            Forget
          </button>
        </li>
      ))}
    </ul>
  );
}
// #endregion doc
