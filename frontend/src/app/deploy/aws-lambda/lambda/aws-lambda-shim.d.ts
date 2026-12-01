/**
 * Harness shim — NOT doc code. The doc's handlers `import type { ... } from
 * "aws-lambda"` but never says to install `@types/aws-lambda`, and it is not
 * installed here (no `npm install` allowed in this harness). These are the
 * minimal fields the doc's code reads, copied from the shapes of
 * @types/aws-lambda (payload 2.0 Function URL event, payload 1.0 REST event).
 * `serverless-http` is declared because it is only installed under backend/.
 */
declare module "aws-lambda" {
  export interface LambdaFunctionURLEvent {
    version: "2.0";
    rawPath: string;
    rawQueryString: string;
    headers: Record<string, string | undefined>;
    body?: string;
    isBase64Encoded: boolean;
    requestContext: { http: { method: string; path: string } } & Record<string, unknown>;
  }
  export interface APIGatewayProxyEvent {
    httpMethod: string;
    path: string;
    headers: Record<string, string | undefined>;
    multiValueQueryStringParameters: Record<string, string[] | undefined> | null;
    body: string | null;
    isBase64Encoded: boolean;
  }
}

declare module "serverless-http" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export default function serverless(app: any, opts?: Record<string, unknown>): (event: unknown, context: unknown) => Promise<{ statusCode: number; headers: Record<string, string>; body: string; isBase64Encoded?: boolean }>;
}
