/**
 * Every agent the server mounts, in doc-nav order. One file per doc group so
 * groups never collide; ids must be unique across all of them (checked at
 * startup in agent-server.ts).
 */
import { AGENTS as gettingStarted } from "./getting-started";
import { AGENTS as chatCustom } from "./chat-custom";
import { AGENTS as threadsStreams } from "./threads-streams";
import { AGENTS as genuiControlledOpen } from "./genui-controlled-open";
import { AGENTS as genuiDeclarative } from "./genui-declarative";
import { AGENTS as interactivity } from "./interactivity";
import { AGENTS as intelligence } from "./intelligence";
import { AGENTS as backendRuntime } from "./backend-runtime";
import type { AgentDef } from "./types";

export const ALL_AGENTS: AgentDef[] = [
  ...gettingStarted,
  ...chatCustom,
  ...threadsStreams,
  ...genuiControlledOpen,
  ...genuiDeclarative,
  ...interactivity,
  ...intelligence,
  ...backendRuntime,
];
