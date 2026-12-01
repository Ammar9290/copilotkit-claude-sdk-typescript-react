/**
 * HARNESS: a structural test double for WebMCP's `document.modelContext`.
 *
 * Real WebMCP needs Chrome 149+ with an origin trial or
 * `chrome://flags/#enable-webmcp-testing`; neither the dev Chromium driven by
 * Playwright nor most browsers have it, and CopilotKit then does nothing (by
 * design). The demo installs this double ONLY when `document.modelContext`
 * is absent, so a browser with real WebMCP is never shadowed.
 *
 * It implements exactly the subset `@copilotkit/core`'s `WebMCPRegistry`
 * depends on (`registerTool(tool, { signal })`, abort = unregister) plus the
 * spec's duplicate-name rejection, and exposes the registrations so the demo
 * can play the part of Chrome's Model Context Tool Inspector.
 */
export type RegisteredTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: Record<string, unknown>;
  execute: (args: Record<string, unknown>, options: { signal?: AbortSignal }) => Promise<unknown>;
};

type Double = {
  isHarnessDouble: true;
  tools: Map<string, RegisteredTool>;
  rejected: { name: string; reason: string }[];
  registerTool(tool: RegisteredTool, options: { signal: AbortSignal }): Promise<undefined>;
};

declare global {
  interface Document {
    modelContext?: unknown;
  }
}

const EVENT = "harness-webmcp-change";

export function installModelContextDouble(): "real" | "double" | "none" {
  if (typeof document === "undefined") return "none";
  const existing = document.modelContext as Partial<Double> | undefined;
  if (existing && !existing.isHarnessDouble) return "real";
  if (existing) return "double";

  const double: Double = {
    isHarnessDouble: true,
    tools: new Map(),
    rejected: [],
    async registerTool(tool, { signal }) {
      if (this.tools.has(tool.name)) {
        this.rejected.push({ name: tool.name, reason: "duplicate name" });
        window.dispatchEvent(new Event(EVENT));
        throw new Error(`A tool named '${tool.name}' is already registered`);
      }
      this.tools.set(tool.name, tool);
      signal.addEventListener("abort", () => {
        if (this.tools.get(tool.name) === tool) this.tools.delete(tool.name);
        window.dispatchEvent(new Event(EVENT));
      });
      window.dispatchEvent(new Event(EVENT));
      return undefined;
    },
  };
  document.modelContext = double;
  return "double";
}

export function readDouble(): Double | null {
  if (typeof document === "undefined") return null;
  const mc = document.modelContext as Partial<Double> | undefined;
  return mc?.isHarnessDouble ? (mc as Double) : null;
}

export const DOUBLE_CHANGE_EVENT = EVENT;
