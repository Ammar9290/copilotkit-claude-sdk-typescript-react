import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/markdown-mode"
      what={
        <>
          With <code>transport: &quot;markdown&quot;</code> the provider sends the component schemas and a
          writing guide as context, and the agent writes the UI in <code>a2ui</code> code blocks inside its reply;
          the chat renders each block as a live surface. No <code>render_ui</code> tool.
        </>
      }
      prompts={["Give me an estimate I can play with: a slider for the number of seats (1-50) and the monthly price at $29 per seat."]}
      expect="The reply has text around a live surface (a Slider and a price); moving the slider updates the value."
      fail="The a2ui block shows as plain code, or the agent answers in text only (it never saw the context entries)."
      files={["frontend/src/app/generative-ui/components/markdown-mode/demo-chat/page.tsx"]}
      notes={[
        <>The page says &quot;Any other agent needs one thing: put the run&apos;s context entries into its system prompt&quot;; the Claude agent is the repo&apos;s, unchanged.</>,
        <>The Python prompt-building snippet is for other backends and is not wired in.</>,
      ]}
    />
  );
}
