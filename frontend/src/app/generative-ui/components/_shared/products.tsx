"use client";

/**
 * ADDED: NOT DOC CODE. The shop pages use a `Product` type and tell the agent to "copy every value
 * from a product of a tool result", but no page publishes the type, a tool or any data. This list is
 * handed to the agent with `useAgentContext` instead, so there is something real to copy. Same list
 * as the Angular and Vue harnesses of this framework.
 */
import { useAgentContext } from "@copilotkit/react-core/v2";

export type Product = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
};

export const PRODUCTS: Product[] = [
  { id: "p-trail", name: "Trail Runner", price: 89, imageUrl: "https://picsum.photos/seed/trail-runner/240/160" },
  { id: "p-road", name: "Road Racer", price: 129, imageUrl: "https://picsum.photos/seed/road-racer/240/160" },
  { id: "p-daily", name: "Daily Trainer", price: 59, imageUrl: "https://picsum.photos/seed/daily-trainer/240/160" },
  { id: "p-tempo", name: "Tempo Flyer", price: 149, imageUrl: "https://picsum.photos/seed/tempo-flyer/240/160" },
  { id: "p-easy", name: "Easy Jogger", price: 45, imageUrl: "https://picsum.photos/seed/easy-jogger/240/160" },
  { id: "p-sock", name: "Running Socks (3 pack)", price: 18, imageUrl: "https://picsum.photos/seed/running-socks/240/160" },
];

/** Mount inside the page's provider. */
export function ProductsContext() {
  useAgentContext({
    description: "The products in the shop (running shoes and socks). Copy values from here into ProductCard.",
    value: PRODUCTS,
  });
  return null;
}
