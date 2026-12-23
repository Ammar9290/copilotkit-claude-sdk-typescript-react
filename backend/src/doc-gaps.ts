/**
 * Things the docs USE but never DEFINE.
 *
 * The "Backend tools and state" code published on
 *   https://docs.copilotkit.ai/claude-sdk-typescript/quickstart#backend-tools-and-state
 *   https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/tool-rendering
 *   https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/state-rendering
 *   https://docs.copilotkit.ai/claude-sdk-typescript/shared-state
 * calls/annotates with each name below, and no page in the framework's doc tree
 * defines or imports any of them (checked against the live docs, 2026-11-20).
 *
 * Without them `claude-agent-sdk-adapter.ts` — which is the doc code verbatim —
 * does not compile, so no backend tool could run at all. They live in this one
 * file, kept as small as possible, so the doc code itself stays untouched and
 * the gap is visible in one place. README §9 lists this as a discrepancy.
 */
import type { BaseEvent } from "@ag-ui/core";
import { z, type ZodRawShape, type ZodTypeAny } from "zod";

/** Never declared in the docs. Shape inferred from how the doc code calls it. */
export type Emit = (event: BaseEvent | (Record<string, unknown> & { type: BaseEvent["type"] })) => void;

/** Never declared in the docs. `buildBackendToolServer` calls it as
 * `executeTool(name, args, state, emit)` and reads `.resultText` / `.state`. */
export type ExecuteTool = (
  name: string,
  args: Record<string, unknown>,
  state: Record<string, unknown>,
  emit: Emit,
) => Promise<{ resultText: string; state?: Record<string, unknown> | null }>; // CHANGED 2026-12-23: `| null`, the Fixed Schema page's handler returns `state: null`

/** Never defined in the docs. Converts an Anthropic `input_schema` (JSON Schema)
 * into the zod raw shape the Claude Agent SDK's `tool()` expects. */
export function zodShapeFromJsonSchema(schema: unknown): ZodRawShape {
  const s = (schema ?? {}) as { properties?: Record<string, unknown>; required?: string[] };
  const required = new Set(s.required ?? []);
  const shape: Record<string, ZodTypeAny> = {};
  for (const [key, prop] of Object.entries(s.properties ?? {})) {
    const t = toZod(prop);
    shape[key] = required.has(key) ? t : t.optional();
  }
  return shape as ZodRawShape;
}

function toZod(prop: unknown): ZodTypeAny {
  const p = (prop ?? {}) as {
    type?: string | string[];
    enum?: unknown[];
    items?: unknown;
    description?: string;
    properties?: Record<string, unknown>;
  };
  let t: ZodTypeAny;
  const type = Array.isArray(p.type) ? p.type[0] : p.type;
  if (p.enum && p.enum.every((v) => typeof v === "string")) {
    t = z.enum(p.enum as [string, ...string[]]);
  } else if (type === "string") t = z.string();
  else if (type === "number" || type === "integer") t = z.number();
  else if (type === "boolean") t = z.boolean();
  else if (type === "array") t = z.array(toZod(p.items));
  else if (type === "object") t = p.properties ? z.object(zodShapeFromJsonSchema(p)) : z.record(z.string(), z.unknown());
  else t = z.unknown();
  return p.description ? t.describe(p.description) : t;
}

/** Never defined in the docs. The Quickstart's `.env.example` documents
 * `COPILOTKIT_AGENT_MODEL` as `anthropic:<model>`; the SDK wants the bare id. */
export function normalizeClaudeAgentSdkModel(model: string): string {
  return model.replace(/^anthropic[:/]/, "");
}
