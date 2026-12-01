/**
 * Agents for the "chat-custom" doc group: Custom Look and Feel (CSS, Slots,
 * Markdown, Headless UI, Reasoning Messages), Multimodal Attachments and
 * Generative UI > Reasoning.
 *
 * Every agent here is the plain shape (a ClaudeAgentAdapter exactly like the
 * Quickstart's), because none of these pages publish backend code of their
 * own — they are frontend customisation pages. Ids are the doc demos' own ids
 * where the page names one (`chat-customization-css`, `chat-slots`,
 * `headless-simple`, `headless-complete`, `reasoning-default`,
 * `reasoning-custom`); pages that name none get a page-slug id.
 *
 * The Voice page has no agent here on purpose: its runtime route points at the
 * Quickstart's root agent (`${AGENT_URL}/`), exactly as the doc's route does.
 */
import type { AgentDef } from "./types";

const BASE = "You are a helpful assistant embedded in a CopilotKit app.";

// #region reasoning
/**
 * Reasoning pages. The doc configures nothing on the backend ("no extra props
 * or configuration"), and for this framework names no thinking option at all.
 *
 * Harness finding (verified with curl against this server, see README §9):
 * with Claude Agent SDK 0.2.141 adaptive thinking is on by default for
 * claude-opus-4-8, and adapter 0.0.6 turns each `thinking` block into
 * REASONING_START / REASONING_MESSAGE_START / REASONING_MESSAGE_END /
 * REASONING_END (+ REASONING_ENCRYPTED_VALUE) — but with ZERO
 * REASONING_MESSAGE_CONTENT events, because the model's default thinking
 * display is "omitted". The card then mounts empty. Passing the Agent SDK's own
 * `thinking: { type: "adaptive", display: "summarized" }` (forwarded by the
 * adapter's config spread) makes the content deltas stream. That option is
 * harness glue: no doc page for this framework mentions it.
 */
const REASONING_OPTIONS: AgentDef["adapterOptions"] = {
  thinking: { type: "adaptive", display: "summarized" },
  effort: "high",
};

const REASONING_PROMPT =
  `${BASE} Before answering, think the problem through step by step. ` +
  "Keep the final answer short.";
// #endregion reasoning

export const AGENTS: AgentDef[] = [
  {
    id: "chat-customization-css",
    doc: "custom-look-and-feel/css",
    systemPrompt: BASE,
  },
  {
    id: "chat-slots",
    doc: "custom-look-and-feel/slots",
    systemPrompt: BASE,
  },
  {
    id: "markdown-rendering",
    doc: "custom-look-and-feel/markdown",
    // Harness glue: the page is about how markdown renders, so the agent is
    // nudged to produce headings, links and code for the renderer to style.
    systemPrompt:
      `${BASE} Format replies as rich Markdown: use "## " headings, ` +
      "bullet lists, inline `code`, fenced code blocks and real https links " +
      "where they help. If the user asks you to echo text verbatim, echo it " +
      "exactly, including any HTML tags, without a code fence.",
  },
  {
    id: "headless-simple",
    doc: "custom-look-and-feel/headless-ui",
    systemPrompt: BASE,
  },
  {
    id: "headless-complete",
    doc: "custom-look-and-feel/headless-ui",
    systemPrompt:
      `${BASE} When the user asks about the weather, call the get_weather ` +
      "tool with the city name, then summarise its result in one sentence.",
  },
  {
    id: "reasoning-default",
    doc: "custom-look-and-feel/reasoning-messages",
    systemPrompt: REASONING_PROMPT,
    adapterOptions: REASONING_OPTIONS,
  },
  {
    id: "reasoning-custom",
    doc: "generative-ui/reasoning",
    systemPrompt: REASONING_PROMPT,
    adapterOptions: REASONING_OPTIONS,
  },
  {
    id: "multimodal-attachments",
    doc: "multimodal-attachments",
    systemPrompt:
      `${BASE} Users may attach images or PDFs. Describe what you see in ` +
      "them concretely (colours, shapes, text) when asked.",
  },
];
