import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/standard-catalog"
      what={
        <>
          <code>standardUI</code>, the 69 ready-made components, on the provider. Further sections: the
          page&apos;s <code>extends</code> (an app ProductCard), <code>omit</code> and <code>overrides</code>{" "}
          (MyCard for Card) catalogs.
        </>
      }
      prompts={["Compare the Starter, Team, and Enterprise plans in a table"]}
      expect="A standard Table renders in the reply (a real table, not markdown)."
      fail="A plain-text or markdown table: render_ui was never offered or never called."
      files={[
        "frontend/src/app/generative-ui/components/standard-catalog/demo-chat/page.tsx",
        "frontend/src/app/generative-ui/components/standard-catalog/catalogs.tsx",
      ]}
      notes={[
        <>The three custom snippets all name their catalog <code>appUI</code>; they are renamed apart (CHANGED). <code>ProductCard</code> and <code>productSchema</code> are not defined by the page: ADDED.</>,
        <>Chart, Map and Icons need no setup in React, as the page says.</>,
      ]}
    />
  );
}
