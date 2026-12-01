"use client";

/**
 * HARNESS: the reasoning demos call `useReasoningDefaultSuggestions()` /
 * `useReasoningCustomSuggestions()` but neither page publishes them. They are
 * evidently thin `useConfigureSuggestions` wrappers; these seed one prompt
 * that makes the model think before answering.
 */
import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

const SUGGESTIONS = [
  {
    title: "Bat and ball puzzle",
    message:
      "A bat and a ball cost $1.10 total; the bat costs $1 more than the ball. How much is the ball?",
  },
  {
    title: "Plan a 3-stop trip",
    message: "Which order visits Paris, Rome and Berlin with the least total travel distance? Think it through.",
  },
];

export function useReasoningDefaultSuggestions() {
  useConfigureSuggestions({ suggestions: SUGGESTIONS, available: "before-first-message" });
}

export function useReasoningCustomSuggestions() {
  useConfigureSuggestions({ suggestions: SUGGESTIONS, available: "before-first-message" });
}
