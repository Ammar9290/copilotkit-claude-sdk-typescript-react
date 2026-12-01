"use client";

import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

/**
 * The doc imports `useFrontendToolsSuggestions` from `./suggestions` and never
 * publishes it. Harness stand-in: static chips for the two tools on the page.
 */
export function useFrontendToolsSuggestions() {
  useConfigureSuggestions({
    suggestions: [
      { title: "Blue gradient", message: "Change the background to a blue gradient." },
      { title: "Open Q3 report", message: "Open the Q3 revenue report." },
    ],
    available: "always",
  });
}
