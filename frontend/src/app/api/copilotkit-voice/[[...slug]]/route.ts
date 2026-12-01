/**
 * The Voice page's runtime route — https://docs.copilotkit.ai/claude-sdk-typescript/voice#nextjs-api-route
 *
 * Verbatim except for ONE substitution: the doc imports
 * `createClaudeHttpAgent` from `@/app/api/_shared/claude-http-agent`, a demo
 * helper it never publishes. It is replaced by the local function below, which
 * returns the Quickstart's `new HttpAgent({ url })` — see README §9.
 * Like the doc, the agent points at `${AGENT_URL}/`, i.e. the Quickstart's root
 * agent.
 */
import type { NextRequest } from "next/server";
import {
  CopilotRuntime,
  TranscriptionService,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";
import type {
  CopilotRuntimeOptions,
  TranscribeFileOptions,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";
import { TranscriptionServiceOpenAI } from "@copilotkit/voice";
import OpenAI from "openai";

// HARNESS: stand-in for the unpublished `@/app/api/_shared/claude-http-agent`.
function createClaudeHttpAgent(url: string) {
  return new HttpAgent({ url });
}

// #region doc
const AGENT_URL = process.env.AGENT_URL || "http://localhost:8000";
type VoiceOpenAI = ConstructorParameters<
  typeof TranscriptionServiceOpenAI
>[0]["openai"];

const voiceDemoAgent = createClaudeHttpAgent(`${AGENT_URL}/`);
type StaticRuntimeAgents = Awaited<
  Exclude<CopilotRuntimeOptions["agents"], (...args: never[]) => unknown>
>;
type RuntimeAgent = StaticRuntimeAgents[keyof StaticRuntimeAgents];

// CopilotRuntime 1.59.4 types against @ag-ui/client@0.0.53 while the
// current local install may still expose @ag-ui/client@0.0.55 at the app root.
// AbstractAgent has private fields, so TypeScript treats those otherwise
// compatible HttpAgent instances nominally. Keep the bridge at the runtime
// boundary; package.json/lock align the clean install back to 0.0.53.
const voiceDemoAgents: Record<string, RuntimeAgent> = {
  "voice-demo": voiceDemoAgent as unknown as RuntimeAgent,
  default: voiceDemoAgent as unknown as RuntimeAgent,
};

class GuardedOpenAITranscriptionService extends TranscriptionService {
  private delegate: TranscriptionServiceOpenAI | null;

  constructor() {
    super();
    const apiKey = process.env.OPENAI_API_KEY;
    this.delegate = apiKey
      ? new TranscriptionServiceOpenAI({
          // @copilotkit/voice currently bundles its own OpenAI package copy.
          // The runtime client shape is compatible, but OpenAI's private fields
          // make TypeScript treat the two package instances nominally.
          openai: new OpenAI({ apiKey }) as unknown as VoiceOpenAI,
        })
      : null;
  }

  async transcribeFile(options: TranscribeFileOptions): Promise<string> {
    if (!this.delegate) {
      throw new Error(
        "OPENAI_API_KEY not configured for this deployment (api key missing). " +
          "Set OPENAI_API_KEY to enable voice transcription.",
      );
    }
    return this.delegate.transcribeFile(options);
  }
}

let cachedHandler: ((req: Request) => Promise<Response>) | null = null;
function getHandler(): (req: Request) => Promise<Response> {
  if (cachedHandler) return cachedHandler;

  const runtime = new CopilotRuntime({
    agents: voiceDemoAgents,
    transcriptionService: new GuardedOpenAITranscriptionService(),
  });

  cachedHandler = createCopilotRuntimeHandler({
    runtime,
    basePath: "/api/copilotkit-voice",
  });
  return cachedHandler;
}

export const POST = (req: NextRequest) => getHandler()(req);
export const GET = (req: NextRequest) => getHandler()(req);
export const PUT = (req: NextRequest) => getHandler()(req);
export const DELETE = (req: NextRequest) => getHandler()(req);
// #endregion doc
