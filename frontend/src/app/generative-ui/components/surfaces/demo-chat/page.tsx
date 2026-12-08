"use client";

/**
 * /generative-ui/components/surfaces demo. Every React snippet of the page on one shop page:
 *  - "Add a page target" / "Limit the components": FeaturedProducts (id "featured", components);
 *  - "Scroll to the surface": a "sidebar-notes" target with autoScroll={false}, plus the page's CSS;
 *  - "One target for each item": one recommendations-<id> target per selected product;
 *  - "When a component fails": the provider below, with the page's errorBoundary.
 * HARNESS glue (outside the doc region): the shop layout, the product picker, the products context,
 * the Inspector hand-off.
 */
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { PRODUCTS, ProductsContext } from "../../_shared/products";
import { FeaturedProducts } from "../featured-products";

// #region doc
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2"; // ADDED: imports not shown
import { GenerativeUISurface } from "@copilotkit/react-core/v2/generative-ui"; // ADDED
import { shopUI } from "../catalog"; // ADDED

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKitProvider
      runtimeUrl="/api/copilotkit"
      generativeUI={{
        ui: shopUI,
        errorBoundary: {
          onError: (info) => console.warn(info.kind, info.surfaceId, info.error.message),
          fallback: ({ retry }) => <button onClick={retry}>Try again</button>,
        },
      }}
      enableInspector={nestedInspectorSetting} // HARNESS: the nested provider owns the Inspector
    >
      {children}
    </CopilotKitProvider>
  );
}

function Recommendations({ product }: { product: (typeof PRODUCTS)[number] }) {
  return (
    <GenerativeUISurface
      key={product.id}
      id={`recommendations-${product.id}`}
      description={`The "You might also like" row under ${product.name}. Show related products here. Never include ${product.name} itself.`}
    />
  );
}

const css = `
[data-generative-ui-surface] {
  scroll-margin-top: 6rem;
}
`;
// #endregion doc

export default function Page() {
  const [selected, setSelected] = useState(PRODUCTS[0]);
  return (
    <DemoFrame parentPath="/generative-ui/components/surfaces" subtitle="agent: default · targets #featured, #recommendations-*, #sidebar-notes">
      <Providers>
        <ProductsContext />
        <style>{css}</style>
        <div className="grid h-full grid-cols-1 lg:grid-cols-[1fr_420px]">
          <main className="min-h-0 space-y-6 overflow-y-auto p-6">
            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Featured Products</h2>
              <FeaturedProducts products={PRODUCTS} />
            </section>
            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Product page</h2>
              <div className="mb-3 flex flex-wrap gap-2 text-xs">
                {PRODUCTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelected(p)}
                    className={`rounded-full border px-2.5 py-1 ${p.id === selected.id ? "border-[var(--accent)] text-[var(--accent)]" : "border-slate-300 dark:border-slate-700"}`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <p className="text-sm font-medium">
                {selected.name} · ${selected.price}
              </p>
              <p className="mb-2 text-xs text-slate-500">You might also like</p>
              <Recommendations product={selected} />
            </section>
            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</h2>
              <GenerativeUISurface id="sidebar-notes" autoScroll={false} />
            </section>
          </main>
          <div className="min-h-0 border-l border-slate-200 dark:border-slate-800">
            <CopilotChat className="h-full" />
          </div>
        </div>
      </Providers>
    </DemoFrame>
  );
}
