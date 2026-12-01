"use client";

import { useSyncExternalStore } from "react";

/**
 * Harness stand-in for the `analytics` object the doc's feedback snippet calls
 * (`analytics.track("feedback", {...})`). The doc never says what it is; this
 * one records every call so the demo can show — and the recorder can assert —
 * that the thumbs handlers actually ran. Not doc code.
 */
export interface TrackedEvent {
  event: string;
  props: Record<string, unknown>;
  at: number;
}

let events: TrackedEvent[] = [];
const listeners = new Set<() => void>();

export const analytics = {
  track(event: string, props: Record<string, unknown>) {
    events = [...events, { event, props, at: Date.now() }];
    listeners.forEach((l) => l());
  },
};

export function useTrackedEvents(): TrackedEvent[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => events,
    () => events,
  );
}
