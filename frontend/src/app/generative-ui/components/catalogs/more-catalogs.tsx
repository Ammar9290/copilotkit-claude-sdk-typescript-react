import { z } from "zod";
import {
  createGenerativeUI,
  exportA2UICatalog,
  standardUI,
  type GenerativeUIComponentProps,
} from "@copilotkit/react-core/v2/generative-ui";

/**
 * The Catalogs page's follow-on snippets (React tab): "Combine catalogs", "Positional parameter order"
 * and "Export the catalog for other A2UI tools", each as published. `cartUI`, `Hero` and `Panel` are
 * used and never defined by the page: the smallest versions are ADDED below.
 */

// ADDED: NOT DOC CODE. "Combine catalogs" extends `cartUI` and registers `Hero`; the page defines neither.
function CartSummary({ count, total }: GenerativeUIComponentProps<typeof cartUI, "CartSummary">) {
  return (
    <div>
      {count} items · ${total}
    </div>
  );
}
const cartUI = createGenerativeUI({
  id: "acme/cart@1",
  components: {
    CartSummary: {
      component: CartSummary,
      description: "A one-line cart summary: item count and total price.",
      props: z.object({ count: z.number(), total: z.number() }),
    },
  },
});
function Hero({ title }: { title: string }) {
  return <h2 className="text-2xl font-semibold">{title}</h2>;
}
// ADDED: NOT DOC CODE. "Positional parameter order" names a `Panel` it never defines.
function Panel({ title, children }: { title: string; color?: string; children?: React.ReactNode }) {
  return (
    <section className="rounded-lg border p-3">
      <h4>{title}</h4>
      {children}
    </section>
  );
}

// Combine catalogs, as published:
export const appUI = createGenerativeUI({
  id: "acme/app@1",
  extends: [standardUI, cartUI],
  components: { Hero: { component: Hero, props: z.object({ title: z.string() }) } },
});

// Positional parameter order, as published:
export const ui = createGenerativeUI({
  id: "acme/panel@1",
  components: {
    Panel: {
      component: Panel,
      props: z.object({ title: z.string(), color: z.string().optional() }),
      slots: { children: "multiple" },
      parameterOrder: ["title", "children"],
    },
  },
});

// Export the catalog for other A2UI tools, as published, except the last line:
export function exportCatalogs() {
  const catalog = exportA2UICatalog(appUI, { title: "Acme app" });
  // CHANGED: the page writes the file with `fs.writeFileSync("acme-catalog.json", ...)`; this module
  // runs in the browser, so the demo shows the JSON on screen instead.
  return { catalog, panel: exportA2UICatalog(ui) };
}
