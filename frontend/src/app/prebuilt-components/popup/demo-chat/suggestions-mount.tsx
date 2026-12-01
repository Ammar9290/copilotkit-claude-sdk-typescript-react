"use client";

// Copied verbatim from the CopilotKit showcase (claude-sdk-typescript/src/app/demos):
// the doc calls this a demo component/hook but does not print its source.

import { usePrebuiltPopupSuggestions } from "./suggestions";

export function Suggestions() {
  usePrebuiltPopupSuggestions();
  return null;
}
