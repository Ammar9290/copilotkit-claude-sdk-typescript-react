import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/state-and-actions"
      what={
        <>
          Generated UI connected to the app: <code>state</code> + <code>bind</code> fill a ProductCard&apos;s{" "}
          <code>inCart</code> from the app&apos;s cart, a <code>functions</code> entry runs app code when the
          card&apos;s Add to cart is clicked, <code>writable</code> keeps what the user types, and an event
          with no function goes to the agent as a user message.
        </>
      }
      prompts={["Show a ProductCard for the Trail Runner (productId p-trail).", "Show three PlanButtons: starter, team, enterprise."]}
      expect="A ProductCard with 'in cart: 0' and an Add to cart button renders; clicking it adds the shoe to the cart on the left and the card shows 'in cart: 1' without a message to the agent."
      fail="No card, or the click does nothing to the cart."
      files={[
        "frontend/src/app/generative-ui/components/state-and-actions/catalog.tsx",
        "frontend/src/app/generative-ui/components/state-and-actions/demo-chat/page.tsx",
      ]}
      notes={[
        <>The page&apos;s two <code>shopUI</code> versions and the writable / event fragments are merged into one catalog (CHANGED). <code>Cart</code> and its store are not defined by the page: ADDED. <code>PlanButton</code> is ADDED for the event fragment.</>,
      ]}
    />
  );
}
