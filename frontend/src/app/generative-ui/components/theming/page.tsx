import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/theming"
      what={
        <>
          The standard components take the provider&apos;s <code>theme</code>: accent <code>#d97706</code>,
          Inter, a 10px radius. Dark mode follows a <code>dark</code> class (the page&apos;s script follows the
          system setting).
        </>
      }
      prompts={["Show a sign-up form for our newsletter with an email field and a submit button."]}
      expect="A standard form renders in an .a2ui-surface; its button uses the amber accent and the rounder radius."
      fail="No surface, or default (neutral) colors."
      files={[
        "frontend/src/app/generative-ui/components/theming/demo-chat/page.tsx",
        "frontend/src/app/generative-ui/components/theming/theme.ts",
      ]}
      notes={[
        <>The dark-mode script is rendered in the demo route, not the shared root layout&apos;s head (CHANGED).</>,
        <>The map style URLs are the page&apos;s placeholders (tiles.example.com); the map theme is kept as published and not mounted.</>,
      ]}
    />
  );
}
