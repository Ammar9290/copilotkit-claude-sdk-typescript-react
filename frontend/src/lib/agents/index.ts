import { AGENT_IDS as gettingStarted } from "./getting-started";
import { AGENT_IDS as chatCustom } from "./chat-custom";
import { AGENT_IDS as threadsStreams } from "./threads-streams";
import { AGENT_IDS as genuiControlledOpen } from "./genui-controlled-open";
import { AGENT_IDS as genuiDeclarative } from "./genui-declarative";
import { AGENT_IDS as interactivity } from "./interactivity";
import { AGENT_IDS as intelligence } from "./intelligence";
import { AGENT_IDS as backendRuntime } from "./backend-runtime";

/** Where the TypeScript agent server listens (Quickstart default). */
export const AGENT_URL = process.env.AGENT_URL ?? "http://localhost:8000";

/** Every per-route agent on the shared runtime, beyond the Quickstart's `default`. */
export const SHARED_AGENT_IDS: string[] = [
  ...gettingStarted,
  ...chatCustom,
  ...threadsStreams,
  ...genuiControlledOpen,
  ...genuiDeclarative,
  ...interactivity,
  ...intelligence,
  ...backendRuntime,
];
