import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/intelligence/learned-skills" />

      <Panel
        title="What it demonstrates"
        actions={<Link href="/intelligence/learned-skills/demo-chat" className="text-sm text-[var(--accent)] underline">Open demo →</Link>}
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Skill delivery with the doc&apos;s <code>BuiltInAgent</code> sample: <code>learnedSkills.containerId</code>{" "}
          makes the agent fetch a verified snapshot of the Space&apos;s published Skills before each run. If the
          snapshot has Skills, the model gets a catalog and the tools <code>copilotkit_load_skill</code> and{" "}
          <code>copilotkit_read_skill_file</code>. If it is empty, both tools are left out. The demo chats with that
          agent and renders any tool call it makes.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Which skills do you have available? Load one if you can."]}
            expect={<>With a published Skill: a <code>copilotkit_load_skill</code> tool card that returns the Skill&apos;s <code>SKILL.md</code>. With an empty Space, as here: a normal reply with no skill tools. A delivery denial or a missing Space fails the run.</>}
            fail={<>A run error that names delivery or entitlement means the Space has <b>Skill delivery</b> turned off, or the key cannot read it.</>}
          />
        </div>
      </Panel>

      <Panel title="Doc vs implementation">
        <Callout tone="premium" title="Needs a published Skill to show delivery">
          Publishing a Skill takes a Learning run that produces a candidate, plus a review. The <code>harness-learning</code> Space has none, so only the empty-snapshot path can be observed.
        </Callout>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li><b>Observed:</b> the Space&apos;s delivery endpoint returns a valid empty snapshot (<code>manifest.json</code> with <code>revision: &quot;0&quot;, skills: []</code>). The agent replies with no skill tools, as the doc predicts for an empty snapshot. The first run under heavy dev-server load failed with <code>The learned-skills request timed out.</code> (default <code>requestTimeoutMs</code> 5000) even though the endpoint itself answers in about 1.5 s.</li>
          <li>The agent also receives <code>copilotkit_knowledge_base_shell</code> from the Intelligence MCP that the runtime attaches to every run on this project. That tool is not mentioned on the page.</li>
          <li>No Claude Agent SDK adapter exists. The page covers BuiltInAgent, LangGraph Py/TS, Mastra, ADK and Microsoft Agent Framework. BuiltInAgent is the only TypeScript option without an extra package (<code>@copilotkit/intelligence-mastra</code> / <code>-langgraph</code> are not installed), so this agent runs inside the Next runtime on AI SDK and not through the Claude Agent SDK server.</li>
          <li>Model <code>openai/gpt-6-luna</code> → <code>anthropic/claude-opus-4-8</code>. Container <code>support-learning</code> → <code>harness-learning</code>. The revision pin is omitted so it follows the latest published Skills.</li>
          <li>BuiltInAgent exposes no public registry status, so delivery can only be checked through tool results, as the doc says.</li>
        </ul>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/intelligence/learned-skills/skills-agent.ts" },
            { file: "frontend/src/app/intelligence/learned-skills/demo-chat/page.tsx" },
            { file: "frontend/src/app/api/copilotkit-intelligence/[[...slug]]/route.ts" },
          ]}
        />
      </Panel>
    </>
  );
}
