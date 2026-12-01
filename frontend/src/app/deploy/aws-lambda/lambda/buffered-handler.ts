// Doc sample verbatim: https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda#buffered-fallback-http-apis-and-alb
// serverless-http is not installed in frontend/ (only backend/): run with NODE_PATH, see the notes page.
// #region doc
import express from "express";
import serverlessHttp from "serverless-http";
import { CopilotRuntime, BuiltInAgent } from "@copilotkit/runtime/v2";
import { createCopilotExpressHandler } from "@copilotkit/runtime/v2/express";

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({ model: "openai/gpt-6-luna" }),
  },
});

const app = express();

app.use(
  createCopilotExpressHandler({
    runtime,
    basePath: "/api/copilotkit",
    cors: true,
  }),
);

export const handler = serverlessHttp(app);
// #endregion doc
