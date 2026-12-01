/**
 * Nav entries for the "backend-deploy" doc group(s). Owned by that group alone.
 *
 * Each route: notes page at `path`, live demo at `path/demo-chat` when
 * `hasDemo` is set. Update `status` / `statusNote` / `summary` as you
 * implement and test — this is the QA record the README and /status read.
 */
import type { NavGroup } from "../nav-config";

export const GROUPS: NavGroup[] = [
  {
    title: "Backend · Deployment",
    routes: [
      {
        path: "/deploy/agentcore",
        title: "AWS AgentCore",
        docPath: "/claude-sdk-typescript/deploy/agentcore",
        summary:
          "The doc's runtime route, AgentCoreRunner and CopilotSidebar against a local stand-in for an AgentCore /invocations URL that enforces a Bearer token.",
        status: "partial",
        statusNote:
          "Not testable locally: a real AgentCore deployment (CLI templates, CDK, Cognito). The doc's 'I already have an agent' path works end to end against a local /invocations stand-in: CopilotSidebar replies, AgentCoreRunner returns an empty snapshot for a never-run thread, and an unset token reproduces the doc's 401 'Missing Authentication Token'. AgentCoreRunner does not type-check (TS2344 on of<BaseEvent>).",
        hasDemo: true,
        agentId: "my_agent",
        nestedProvider: true,
      },
      {
        path: "/deploy/aws-lambda",
        title: "AWS Lambda",
        docPath: "/claude-sdk-typescript/deploy/aws-lambda",
        summary:
          "The doc's Lambda handlers (Function URL streaming, REST payload 1.0, serverless-http fallback) invoked locally through a Function-URL emulator.",
        status: "partial",
        statusNote:
          "Not testable locally: AWS Function URL / API Gateway / CDK / SAM. The doc's handlers run under a local emulator: Function URL handler chat works and streams progressively (21 chunks over ~2 s), REST payload-1.0 handler chat works, serverless-http buffered handler returns one buffered body. Needs @types/aws-lambda (never mentioned) \u2014 shimmed.",
        hasDemo: true,
        agentId: "default",
        nestedProvider: true,
      },
      {
        path: "/deploy/langsmith",
        title: "LangSmith Platform",
        docPath: "/claude-sdk-typescript/deploy/langsmith",
        summary: "A LangGraph / Google ADK deployment page whose body is a single unresolved include — nothing to implement.",
        status: "reference",
        statusNote:
          "Doc body is only `<Content partial=\"integrations/langsmith/index.mdx\" />` under a LangGraph/ADK title; no Claude Agent SDK content or code.",
      },
    ],
  },
  {
    title: "Backend · Debugging",
    routes: [
      {
        path: "/inspector",
        title: "Inspector",
        docPath: "/claude-sdk-typescript/inspector",
        summary:
          "The built-in Inspector overlay on the root provider, with a chat, a frontend tool and a context entry so its Agent, AG-UI Events, Frontend Tools and Context panes have content.",
        status: "working",
        hasDemo: true,
        agentId: "default",
      },
      {
        path: "/vs-code-extension",
        title: "VS Code Extension",
        docPath: "/claude-sdk-typescript/vs-code-extension",
        summary:
          "Reference for the VS Code extension; its AG-UI Inspector's data source ({runtimeUrl}/cpk-debug-events) is exercised live against the shared runtime.",
        status: "partial",
        statusNote:
          "The extension itself runs only inside VS Code (not testable here). Its AG-UI Inspector data source works: GET /api/copilotkit/cpk-debug-events streams every runtime event (RUN_STARTED \u2026 RUN_FINISHED seen live).",
        hasDemo: true,
        agentId: "default",
      },
    ],
  },
];
