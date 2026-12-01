/**
 * A LOCAL Lambda Function URL emulator for /deploy/aws-lambda —
 * https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda
 *
 * NOT TESTABLE LOCALLY: real Lambda, Function URLs, API Gateway. This route
 * stands in for the AWS front door so the doc's handler code itself runs:
 *
 *  1. installs a minimal `awslambda` global — `streamifyResponse` and
 *     `HttpResponseStream.from` — the two things the managed Node.js runtime
 *     injects and the doc's handler calls;
 *  2. turns the browser's Request into a Lambda event (payload 2.0 for the
 *     Function URL handler, or 1.0 with `?variant=rest`... selected by the
 *     `x-lambda-variant: rest` header) and invokes the doc's exported `handler`;
 *  3. streams whatever the handler pipes into its response stream back to the
 *     browser, with the status/headers it attached via `HttpResponseStream.from`.
 *
 * The path after `/api/copilotkit-aws-lambda` becomes the event's raw path, so
 * the frontend uses runtimeUrl `/api/copilotkit-aws-lambda/api/copilotkit`
 * — the doc's `basePath` — exactly like `https://<url-id>.lambda-url…/api/copilotkit`.
 */
import { PassThrough, Readable, type Writable } from "node:stream";

type Meta = { statusCode: number; headers?: Record<string, string> };
type StreamHandler = (event: unknown, responseStream: Writable, context: unknown) => Promise<void>;

// 1. The managed runtime's `awslambda` global (only what the doc's code uses).
const g = globalThis as unknown as { awslambda?: unknown };
g.awslambda ??= {
  streamifyResponse: (h: StreamHandler) => h,
  HttpResponseStream: {
    from(stream: Writable & { __meta?: (m: Meta) => void }, metadata: Meta) {
      stream.__meta?.(metadata);
      return stream;
    },
  },
};

const PREFIX = "/api/copilotkit-aws-lambda";

async function invoke(req: Request): Promise<Response> {
  const variant = req.headers.get("x-lambda-variant") === "rest" ? "rest" : "function-url";
  const { handler } = (await (variant === "rest"
    ? import("@/app/deploy/aws-lambda/lambda/handler-rest")
    : import("@/app/deploy/aws-lambda/lambda/handler"))) as unknown as { handler: StreamHandler };

  const url = new URL(req.url);
  const rawPath = url.pathname.slice(PREFIX.length) || "/";
  const headers: Record<string, string> = {};
  req.headers.forEach((v, k) => (headers[k] = v));
  headers.host = url.host;
  const body = req.method === "GET" || req.method === "HEAD" ? undefined : await req.text();

  // 2. Build the event the front door would deliver.
  const event =
    variant === "rest"
      ? {
          httpMethod: req.method,
          path: rawPath,
          headers,
          multiValueQueryStringParameters: url.search
            ? Object.fromEntries([...url.searchParams.keys()].map((k) => [k, url.searchParams.getAll(k)]))
            : null,
          body: body ?? null,
          isBase64Encoded: false,
        }
      : {
          version: "2.0",
          rawPath,
          rawQueryString: url.search.slice(1),
          headers,
          body,
          isBase64Encoded: false,
          requestContext: { http: { method: req.method, path: rawPath } },
        };

  // 3. Run it; resolve as soon as status/headers are attached.
  const stream = new PassThrough() as PassThrough & { __meta?: (m: Meta) => void };
  const meta = new Promise<Meta>((resolve) => (stream.__meta = resolve));
  const done = handler(event, stream, {}).catch((e) => {
    stream.destroy(e as Error);
  });
  const m = await Promise.race([meta, done.then(() => ({ statusCode: 502 }) as Meta)]);
  const out = new Headers(m.headers ?? {});
  out.set("x-lambda-emulator", variant);
  return new Response(Readable.toWeb(stream) as ReadableStream, { status: m.statusCode, headers: out });
}

export { invoke as GET, invoke as POST, invoke as PATCH, invoke as DELETE, invoke as OPTIONS };
