"use client";

/**
 * /generative-ui/components/state-and-actions demo: a real cart in React state (left), connected to
 * whatever the agent renders by the page's CartState (useGenerativeUIState) and CartActions
 * (useGenerativeUIFunction), as published. HARNESS glue: the cart store, the cart panel, the products
 * context and the Inspector hand-off.
 */
import { useCallback, useMemo, useState } from "react";
import { CopilotChat, CopilotKitProvider } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

import { PRODUCTS, ProductsContext } from "../../_shared/products";
import { shopUI, type Cart } from "../catalog";

// #region doc
import { useGenerativeUIFunction, useGenerativeUIState } from "@copilotkit/react-core/v2/generative-ui";

function CartState({ cart }: { cart: Cart }) {
  useGenerativeUIState(shopUI, "cart", { items: cart.items });
  return null;
}

function CartActions({ cart }: { cart: Cart }) {
  useGenerativeUIFunction(shopUI, "addToCart", ({ productId, quantity }) => {
    cart.addItem(productId, quantity);
    return { added: productId };
  });
  return null;
}
// #endregion doc

// ADDED: NOT DOC CODE. The smallest cart that has the `items` and `addItem` the page calls.
function useCart(): Cart {
  const [items, setItems] = useState<Cart["items"]>([]);
  const addItem = useCallback((productId: string, quantity: number) => {
    setItems((prev) =>
      prev.some((i) => i.productId === productId)
        ? prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i))
        : [...prev, { productId, quantity }],
    );
  }, []);
  return useMemo(() => ({ items, addItem }), [items, addItem]);
}

export default function Page() {
  const cart = useCart();
  const count = cart.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <DemoFrame parentPath="/generative-ui/components/state-and-actions" subtitle="agent: default · ui: shopUI (state, functions, writable)">
      <CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: shopUI }} enableInspector={nestedInspectorSetting}>
        <ProductsContext />
        <CartState cart={cart} />
        <CartActions cart={cart} />
        <div className="grid h-full grid-cols-1 lg:grid-cols-[280px_1fr]">
          <aside className="min-h-0 space-y-2 overflow-y-auto border-r border-slate-200 p-4 text-sm dark:border-slate-800">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Cart (app state): <span data-testid="cart-count">{count}</span>
            </h2>
            <ul className="space-y-1">
              {cart.items.map((i) => (
                <li key={i.productId} className="flex justify-between">
                  <span>{PRODUCTS.find((p) => p.id === i.productId)?.name ?? i.productId}</span>
                  <span>× {i.quantity}</span>
                </li>
              ))}
            </ul>
          </aside>
          <CopilotChat className="h-full min-h-0" />
        </div>
      </CopilotKitProvider>
    </DemoFrame>
  );
}
