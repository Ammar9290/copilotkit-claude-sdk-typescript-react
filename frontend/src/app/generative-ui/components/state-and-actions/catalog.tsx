import { useState } from "react";
import { z } from "zod"; // ADDED: import not shown
import {
  createGenerativeUI,
  type GenerativeUIComponentProps,
} from "@copilotkit/react-core/v2/generative-ui";

/**
 * The State and actions page's app/catalog.tsx (React tab). The page publishes `shopUI` twice (once
 * with `state` + `bind`, once with `functions` + `events`) and the `writable` and "send a click to the
 * agent" fragments. CHANGED: merged into one catalog, every key as published, so one provider runs
 * them together.
 */

// "Show live app state", as published:
const cartSchema = z.object({
  items: z.array(z.object({ productId: z.string(), quantity: z.number() })),
});

export type Cart = z.infer<typeof cartSchema> & { addItem: (productId: string, quantity: number) => void }; // ADDED: the page uses `Cart` and never defines it

// The component of "Run your code on a click", as published, plus one ADDED line that shows the bound
// `inCart` prop of the state snippet.
function ProductCard({ productId, name, onAddToCart, inCart }: GenerativeUIComponentProps<typeof shopUI, "ProductCard">) {
  const [error, setError] = useState<string>();
  return (
    <article>
      <h4>{name}</h4>
      <p data-testid="in-cart">in cart: {inCart}</p>{/* ADDED: shows the bound prop */}
      <button
        onClick={async () => {
          const result = await onAddToCart?.({ productId });
          if (result) setError(result.ok ? undefined : result.error.message);
        }}
      >
        Add to cart
      </button>
      {error ? <p role="alert">{error}</p> : null}
    </article>
  );
}

// ADDED: NOT DOC CODE. "Send a click to the agent" gives the `onChoose` event and no component.
function PlanButton({ plan, onChoose }: GenerativeUIComponentProps<typeof shopUI, "PlanButton">) {
  return <button onClick={() => onChoose?.({ plan })}>Choose {plan}</button>;
}

// "Keep what the user types", as published:
function CheckoutForm({ email, setEmail }: GenerativeUIComponentProps<typeof shopUI, "CheckoutForm">) {
  return <input value={email ?? ""} onChange={(event) => setEmail(event.target.value)} />;
}

export const shopUI = createGenerativeUI({
  id: "acme/shop@1",
  state: { cart: cartSchema },
  functions: {
    addToCart: {
      description: "Add a product to the cart",
      parameters: z.object({ productId: z.string(), quantity: z.number().default(1) }),
    },
  },
  components: {
    ProductCard: {
      component: ProductCard,
      props: z.object({ productId: z.string(), name: z.string(), inCart: z.number() }),
      bind: {
        inCart: (state, { productId }) =>
          state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0,
      },
      events: { onAddToCart: {} },
    },
    PlanButton: {
      component: PlanButton,
      description: "A button that lets the user pick a plan.", // ADDED
      props: z.object({ plan: z.string() }), // ADDED
      events: {
        onChoose: {
          description: "The user picked a plan",
          parameters: z.object({ plan: z.string() }),
        },
      },
    },
    CheckoutForm: {
      component: CheckoutForm,
      props: z.object({ email: z.string().optional() }),
      writable: ["email"],
    },
  },
});
