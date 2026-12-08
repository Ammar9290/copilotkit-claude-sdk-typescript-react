import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/from-a2ui"
      what={
        <>
          The app after the move from the a2ui renderer: the provider takes <code>generativeUI=&#123;&#123; ui: appUI &#125;&#125;</code>,
          the custom catalog is one <code>createGenerativeUI</code> entry per component (Airport, Arrow) on top of{" "}
          <code>standardUI</code>, and the runtime needs no A2UI option.
        </>
      }
      prompts={["Show the flight from SFO (San Francisco) to JFK (New York): an Airport, an Arrow and an Airport, in a Row."]}
      expect="Two Airport components (code + city) with an Arrow between them render in the reply."
      fail="Plain text, or standard components only."
      files={[
        "frontend/src/app/generative-ui/components/from-a2ui/app-ui.tsx",
        "frontend/src/app/generative-ui/components/from-a2ui/demo-chat/page.tsx",
        "frontend/src/app/generative-ui/components/from-a2ui/before.tsx",
      ]}
      notes={[
        <>The page never shows the <code>Airport</code> / <code>Arrow</code> renderers: minimal versions ADDED.</>,
        <>The Before code (v1 provider with the a2ui renderer) is kept as published and not mounted.</>,
      ]}
    />
  );
}
