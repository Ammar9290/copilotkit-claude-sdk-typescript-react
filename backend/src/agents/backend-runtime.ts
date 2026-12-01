/**
 * Agents for the "backend-runtime" doc group (Backend · Runtime, Deployment,
 * Debugging). Owned by that group alone - other groups add their own file;
 * nobody edits another group's file.
 *
 * Most pages in this group are about the Copilot Runtime, not the agent, so
 * several agents here are PROBES (harness glue): they answer with exactly what
 * reached them - headers, message counts, identity - so the runtime behaviour
 * each doc page describes can be asserted instead of inferred.
 */
import { ClaudeAgentAdapter } from "@ag-ui/claude-agent-sdk";
import type { RunAgentInput } from "@ag-ui/core";

import { sseHandler, streamAdapter } from "./backend-runtime/sse";
import type { AgentDef } from "./types";

const MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-4-8";

function claude(agentId: string, systemPrompt: string) {
  return new ClaudeAgentAdapter({
    agentId,
    model: MODEL,
    systemPrompt,
    tools: [],
    permissionMode: "dontAsk",
    maxTurns: 10,
  });
}

/** Decode (not verify) a JWT payload. The RUNTIME verified it in `onRequest`;
 * the agent only reads the claims it was forwarded. */
function jwtClaims(authorization: string | undefined): Record<string, unknown> | null {
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined;
  const payload = token?.split(".")[1];
  if (!payload) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

// ── /backend/ag-ui ──────────────────────────────────────────────────────────
// The doc's `useAgent({ agentId: "research-agent" })`. Given one backend tool
// that also writes state, so a single run exercises every callback family the
// doc's table lists (lifecycle, text, tool calls, state).
const researchAgent: AgentDef = {
  id: "research-agent",
  doc: "backend/ag-ui",
  systemPrompt:
    "You are a research assistant. When the user asks about a topic, call the " +
    "`record_finding` tool once with a one-sentence finding, then answer in two sentences.",
  backendTools: {
    toolSchemas: [
      {
        name: "record_finding",
        description: "Record a research finding in shared state.",
        input_schema: {
          type: "object",
          properties: {
            topic: { type: "string" },
            finding: { type: "string", description: "One sentence." },
          },
          required: ["topic", "finding"],
        },
      },
    ],
    initialState: { findings: [] },
    executeTool: async (name, args, state) => {
      if (name !== "record_finding") return { resultText: `unknown tool ${name}` };
      const findings = [...((state.findings as unknown[]) ?? []), args];
      return { resultText: "recorded", state: { ...state, findings } };
    },
  },
};

// ── /backend/copilot-runtime → "Forwarding request headers to your agent" ──
// Echoes the request headers that the runtime forwarded, so the demo can
// check the default denylist and `forwardHeaders` policy header by header.
const headerEcho: AgentDef = {
  id: "backend-runtime-header-echo",
  doc: "backend/copilot-runtime#forwarding-request-headers-to-your-agent",
  handler: sseHandler((_input, req) => {
    const forwarded = Object.fromEntries(
      Object.entries(req.headers).filter(
        ([k]) => k === "authorization" || k.startsWith("x-"),
      ),
    );
    return "HEADERS_RECEIVED " + JSON.stringify(forwarded);
  }),
};

// ── /backend/message-history ───────────────────────────────────────────────
// Reports how many messages each run actually carried, so `messageFilter`
// and `TrimHistoryMiddleware` can be checked against the real request body.
const historyProbe: AgentDef = {
  id: "message-history-probe",
  doc: "backend/message-history",
  handler: sseHandler((input: RunAgentInput) => {
    const roles = input.messages.map((m) => m.role).join(", ");
    return `RECEIVED ${input.messages.length} message(s): [${roles}]`;
  }),
};

// ── /auth ──────────────────────────────────────────────────────────────────
// The runtime authenticates the Bearer token in `onRequest`; this agent proves
// the token was forwarded to it. It emits the claims it read as a
// STATE_SNAPSHOT (so the demo can render them) and tells the model who it is
// talking to.
const authAgent: AgentDef = {
  id: "auth-agent",
  doc: "auth",
  handler: (req, res) => {
    const claims = jwtClaims(req.headers.authorization);
    const who = claims ? `${claims.name} (id ${claims.sub}, role ${claims.role})` : "an anonymous caller";
    streamAdapter(
      claude(
        "auth-agent",
        `You are embedded in a CopilotKit app. The request was forwarded with a verified ` +
          `token for ${who}. When asked who the user is, state their name and role exactly.`,
      ),
      req,
      res,
      {
        mergeState: {
          agentSawIdentity: claims ? { sub: claims.sub, name: claims.name, role: claims.role } : null,
          agentSawAuthorizationHeader: Boolean(req.headers.authorization),
        },
      },
    );
  },
};

// ── /deploy/agentcore ───────────────────────────────────────────────────────
// A LOCAL STAND-IN for an AgentCore Runtime `/invocations` URL (we cannot
// deploy to AWS from here). It enforces a Bearer token the way AgentCore does
// and, when missing or wrong, answers with the exact 401 body the doc's
// Troubleshooting section quotes. Otherwise it runs a Claude agent.
export const AGENTCORE_LOCAL_TOKEN = process.env.AGENTCORE_ACCESS_TOKEN ?? "local-agentcore-token";
const agentcoreAgent = claude(
  "agentcore-invocations",
  "You are an agent deployed on (a local stand-in for) AWS Bedrock AgentCore. Be brief.",
);
const agentcoreInvocations: AgentDef = {
  id: "agentcore-invocations",
  doc: "deploy/agentcore",
  handler: (req, res) => {
    if (req.headers.authorization !== `Bearer ${AGENTCORE_LOCAL_TOKEN}`) {
      res.status(401).json({
        jsonrpc: "2.0",
        error: { code: -32001, message: "Missing Authentication Token" },
        id: "null",
      });
      return;
    }
    streamAdapter(agentcoreAgent, req, res);
  },
};

// ── /backend/self-managed-agents ───────────────────────────────────────────
const selfManagedSupport: AgentDef = {
  id: "self-managed-support",
  doc: "backend/self-managed-agents",
  systemPrompt:
    "You are the support-agent, reached by the browser through `selfManagedAgents` " +
    "(no Copilot Runtime in between). Start every reply with '[support-agent]'.",
};
const selfManagedDev: AgentDef = {
  id: "self-managed-dev",
  doc: "backend/self-managed-agents#development-local-agents",
  systemPrompt:
    "You are my-agent, reached through `agents__unsafe_dev_only`. Start every reply with '[my-agent]'.",
};

export const AGENTS: AgentDef[] = [
  researchAgent,
  headerEcho,
  historyProbe,
  authAgent,
  agentcoreInvocations,
  selfManagedSupport,
  selfManagedDev,
];
