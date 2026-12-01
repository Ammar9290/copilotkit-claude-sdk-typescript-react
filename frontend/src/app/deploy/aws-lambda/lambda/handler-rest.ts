// Doc sample: https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda#1-adapt-the-handler-to-payload-format-10
// The doc gives only `toFetchRequest(event: APIGatewayProxyEvent)` (verbatim below) and says the
// Function URL section's runtime + `awslambda.streamifyResponse(...)` block "works as-is on top of
// this". Harness glue: those two parts are copied in from ./handler.ts unchanged.
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  BuiltInAgent,
} from "@copilotkit/runtime/v2";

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

// #region doc
import type { APIGatewayProxyEvent } from "aws-lambda";

// REST proxy integrations deliver payload format 1.0: `httpMethod` and `path`
// rather than `requestContext.http.method` and `rawPath`. `path` excludes the
// stage name, which is what we want — it lines up with the runtime's basePath.
function toFetchRequest(event: APIGatewayProxyEvent): Request {
  const method = event.httpMethod;
  const headers = new Headers();
  for (const [name, value] of Object.entries(event.headers)) {
    if (value != null) headers.append(name, value);
  }

  const query = new URLSearchParams();
  for (const [name, values] of Object.entries(
    event.multiValueQueryStringParameters ?? {},
  )) {
    for (const value of values ?? []) query.append(name, value);
  }
  const search = query.toString();

  const hasBody = method !== "GET" && method !== "HEAD" && event.body != null;

  return new Request(
    `https://${headers.get("host") ?? "localhost"}${event.path}${search ? `?${search}` : ""}`,
    {
      method,
      headers,
      body: hasBody
        ? event.isBase64Encoded
          ? Buffer.from(event.body!, "base64")
          : event.body
        : undefined,
    },
  );
}
// #endregion doc

export const handler = awslambda.streamifyResponse(
  async (event: APIGatewayProxyEvent, responseStream) => {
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
