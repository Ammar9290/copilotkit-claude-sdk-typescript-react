// Doc sample verbatim: https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda#1-the-handler
// #region doc
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { LambdaFunctionURLEvent } from "aws-lambda";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  BuiltInAgent,
} from "@copilotkit/runtime/v2";

// Created once per container, reused across warm invocations.
const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

const copilotHandler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});

function toFetchRequest(event: LambdaFunctionURLEvent): Request {
  const method = event.requestContext.http.method;
  const host = event.headers.host ?? "localhost";
  const query = event.rawQueryString ? `?${event.rawQueryString}` : "";

  const hasBody = method !== "GET" && method !== "HEAD" && event.body != null;

  return new Request(`https://${host}${event.rawPath}${query}`, {
    method,
    headers: new Headers(event.headers as Record<string, string>),
    body: hasBody
      ? event.isBase64Encoded
        ? Buffer.from(event.body!, "base64")
        : event.body
      : undefined,
  });
}

export const handler = awslambda.streamifyResponse(
  async (event: LambdaFunctionURLEvent, responseStream) => {
    const response = await copilotHandler(toFetchRequest(event));

    // Status and headers must be attached before the first byte is written.
    const stream = awslambda.HttpResponseStream.from(responseStream, {
      statusCode: response.status,
      headers: Object.fromEntries(response.headers),
    });

    if (!response.body) {
      stream.end();
      return;
    }

    // Readable.fromWeb bridges the Fetch ReadableStream to a Node stream, so
    // SSE chunks reach the client as the agent produces them.
    await pipeline(Readable.fromWeb(response.body as any), stream);
  },
);
// #endregion doc
