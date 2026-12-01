/**
 * HARNESS: `searchOrders(status)` — both WebMCP doc samples call it, neither
 * defines it. A deterministic in-memory list so results are checkable.
 */
export type OrderStatus = "open" | "shipped" | "delivered";

const ORDERS = [
  { id: "ORD-1001", item: "Mechanical keyboard", status: "open" as const },
  { id: "ORD-1002", item: "USB-C dock", status: "shipped" as const },
  { id: "ORD-1003", item: "27in monitor", status: "delivered" as const },
  { id: "ORD-1004", item: "Desk lamp", status: "open" as const },
];

/** Every call is also recorded, so the demo can show WHO called the handler. */
export const orderSearchLog: { at: string; status: OrderStatus; count: number }[] = [];

export async function searchOrders(status: OrderStatus) {
  const result = ORDERS.filter((o) => o.status === status);
  orderSearchLog.push({ at: new Date().toLocaleTimeString(), status, count: result.length });
  if (typeof window !== "undefined") window.dispatchEvent(new Event("orders-searched"));
  return result;
}
