import { z } from "zod";

/**
 * The Standard catalog page's three catalog snippets (React tab), each as published. The page names
 * all three `appUI`; here they are kept apart (renamed exports, CHANGED) so the demo can switch.
 */

// "Add your own components", as published:
import { createGenerativeUI, standardUI } from "@copilotkit/react-core/v2/generative-ui";

// ADDED: NOT DOC CODE. The snippet registers `ProductCard` with a `productSchema` and defines neither.
const productSchema = z.object({ name: z.string(), price: z.number() });
function ProductCard({ name, price }: z.infer<typeof productSchema>) {
  return (
    <article data-testid="app-product-card">
      <h4>{name}</h4>
      <p>${price}</p>
    </article>
  );
}

export const extendUI = createGenerativeUI({ // CHANGED: `appUI` in the doc
  id: "acme/app@1",
  extends: [standardUI],
  components: {
    ProductCard: { component: ProductCard, props: productSchema },
  },
});

// "Drop components", as published:
export const omitUI = createGenerativeUI({ // CHANGED: `appUI` in the doc
  id: "acme/app@1",
  extends: [standardUI.omit(["Map", "Video", "HtmlView"])],
  components: {},
});

// "Replace a component", as published:
import type { GenerativeUIComponentProps } from "@copilotkit/react-core/v2/generative-ui";

function MyCard({ children }: GenerativeUIComponentProps<typeof standardUI, "Card">) {
  return <div className="rounded-2xl border p-6 shadow-sm">{children}</div>;
}

export const overrideUI = createGenerativeUI({ // CHANGED: `appUI` in the doc
  id: "acme/app@1",
  extends: [standardUI],
  overrides: { Card: { component: MyCard } },
  components: {},
});
