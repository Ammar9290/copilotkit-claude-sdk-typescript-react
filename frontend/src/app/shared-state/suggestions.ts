// Copied unchanged from the CopilotKit showcase (showcase/integrations/claude-sdk-typescript/src/app/demos/shared-state-read-write/suggestions.ts)
// — the file behind the doc page's Code tab. Only this line is ours.
"use client";

import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

export function useSharedStateReadWriteSuggestions() {
  useConfigureSuggestions({
    suggestions: [
      { title: "Greet me", message: "Say hi and introduce yourself." },
      {
        title: "Remember something",
        message:
          "Remember that I prefer morning meetings and that I don't eat dairy.",
      },
      {
        title: "Plan a weekend",
        message: "Suggest a weekend plan based on my interests.",
      },
    ],
    available: "always",
  });
}
