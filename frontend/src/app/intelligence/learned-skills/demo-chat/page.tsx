"use client";

/**
 * Skill delivery — chat with the doc's BuiltInAgent (`learnedSkills` on the
 * `harness-learning` Space). When the Space has a published Skill the model
 * gets a catalog plus `copilotkit_load_skill` / `copilotkit_read_skill_file`;
 * tool calls render here through a wildcard renderer so they are visible.
 * https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/learned-skills
 */
import { CopilotChat, useDefaultRenderTool } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import { IntelligenceProvider } from "@/components/intelligence/intelligence-provider";

// Harness glue: make any skill-tool call visible in the transcript.
function ToolCallsVisible() {
  useDefaultRenderTool({
    render: ({ name, status, result }) => (
      <div data-testid="skill-tool-call" data-tool={name} className="my-1 rounded border px-2 py-1 font-mono text-xs">
        {name} · {status} {result ? `· ${String(result).slice(0, 200)}` : ""}
      </div>
    ),
  });
  return null;
}

export default function Page() {
  return (
    <DemoFrame parentPath="/intelligence/learned-skills" subtitle="BuiltInAgent learnedSkills · container harness-learning">
      <IntelligenceProvider>
        <ToolCallsVisible />
        <CopilotChat agentId="intelligence-skills" className="h-full" />
      </IntelligenceProvider>
    </DemoFrame>
  );
}
