/**
 * The nav, the route headers, /status and the README status table all read
 * from here, so a doc page and its implementation status are described once.
 *
 * Route paths mirror the doc URLs under docs.copilotkit.ai/claude-sdk-typescript
 * (prefix stripped). Order and grouping follow the live doc sidebar as of the
 * 2026-11-20 re-sync. Concepts and Troubleshooting are intentionally out of
 * scope (README §9 says why).
 *
 * The routes themselves live in `./nav/<group>.ts`, one file per doc group, so
 * each group is owned and edited in one place. This file only stitches them
 * together in sidebar order. Keep this module (and `./nav/*`) free of runtime
 * imports — the autorecorder's `nav:check` imports it directly under tsx.
 */
import { GROUPS as gettingStarted } from "./nav/getting-started";
import { GROUPS as chatCustom } from "./nav/chat-custom";
import { GROUPS as threadsBasics } from "./nav/threads-basics";
import { GROUPS as genuiControlled } from "./nav/genui-controlled";
import { GROUPS as genuiDeclarative } from "./nav/genui-declarative";
import { GROUPS as genuiOpen } from "./nav/genui-open";
import { GROUPS as interactivity } from "./nav/interactivity";
import { GROUPS as intelligence } from "./nav/intelligence";
import { GROUPS as agUiStreams } from "./nav/ag-ui-streams";
import { GROUPS as intelligenceFeatures } from "./nav/intelligence-features";
import { GROUPS as backendRuntime } from "./nav/backend-runtime";
import { GROUPS as backendDeploy } from "./nav/backend-deploy";
import { GROUPS as harness } from "./nav/harness";

export const DOCS_ROOT = "https://docs.copilotkit.ai/claude-sdk-typescript";

export type RouteStatus =
  | "working"
  | "partial"
  | "reference"
  | "broken"
  | "not-started";

export interface RouteMeta {
  path: string;
  title: string;
  docPath: string;
  summary: string;
  status: RouteStatus;
  statusNote?: string;
  offNav?: boolean;
  /** Owns a live surface at `<path>/demo-chat`. */
  hasDemo?: boolean;
  /** Agent id (frontend runtime name == backend mount path). */
  agentId?: string;
  /** The demo mounts its own nested <CopilotKit>; root inspector stands down. */
  nestedProvider?: boolean;
  /** Needs a CopilotKit Intelligence key / premium plan to fully exercise. */
  premium?: boolean;
}

export function demoPath(route: RouteMeta): string | undefined {
  if (!route.hasDemo) return undefined;
  return route.path === "/" ? "/demo-chat" : `${route.path}/demo-chat`;
}

export interface NavGroup {
  title: string;
  routes: RouteMeta[];
}

export const NAV: NavGroup[] = [
  ...gettingStarted,
  ...chatCustom,
  ...threadsBasics,
  ...genuiControlled,
  ...genuiDeclarative,
  ...genuiOpen,
  ...interactivity,
  ...intelligence,
  ...agUiStreams,
  ...intelligenceFeatures,
  ...backendRuntime,
  ...backendDeploy,
  ...harness,
];

export const ALL_ROUTES: RouteMeta[] = NAV.flatMap((g) => g.routes);

export function findRoute(path: string): RouteMeta | undefined {
  return ALL_ROUTES.find((r) => r.path === path);
}

export function docUrl(route: RouteMeta): string {
  return `https://docs.copilotkit.ai${route.docPath}`;
}

export const STATUS_LABEL: Record<RouteStatus, string> = {
  working: "Working",
  partial: "Partial",
  reference: "Reference",
  broken: "Broken",
  "not-started": "Not started",
};
