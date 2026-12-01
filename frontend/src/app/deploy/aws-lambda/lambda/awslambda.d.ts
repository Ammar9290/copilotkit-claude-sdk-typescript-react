// Doc sample verbatim: https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda#1-the-handler
import type { Writable } from "node:stream";

declare global {
  namespace awslambda {
    function streamifyResponse<TEvent>(
      handler: (event: TEvent, responseStream: Writable, context: unknown) => Promise<void>,
    ): (event: TEvent, responseStream: Writable, context: unknown) => Promise<void>;

    namespace HttpResponseStream {
      function from(
        stream: Writable,
        metadata: { statusCode: number; headers?: Record<string, string> },
      ): Writable;
    }
  }
}

export {};
