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
];
