import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/transports"
      what={
        <>
          How the UI travels: the tool transport (the runtime adds <code>render_ui</code> when a run carries the
          catalog), the markdown transport (<code>a2ui</code> code blocks in the reply), and{" "}
          <code>agentIds</code> to give generative UI to some agents only.
        </>
      }
      prompts={["Compare the Starter, Team, and Enterprise plans in a table"]}
      expect="Tool section: a standard Table renders in the reply. Markdown section: the same from an a2ui code block. agentIds section: plain text only (the default agent is not 'shop')."
      fail="A markdown table in the tool section means render_ui was never offered or called."
      files={["frontend/src/app/generative-ui/components/transports/demo-chat/page.tsx"]}
      notes={[
        <>
          The runtime option <code>generativeUI: true</code> is not set on the shared runtime: the page says
          leaving it out adds the tool to every run that carries a tool-transport catalog, which is what these
          demos need.
        </>,
      ]}
    />
  );
}
