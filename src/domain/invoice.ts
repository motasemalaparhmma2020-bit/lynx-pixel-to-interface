import { cartTotals } from "./cart";
import { remainingDue } from "./payment";
import type { Cart, Invoice, PaymentMethod, Product } from "./types";

export function invoiceNumber(seq: number): string {
  return `S-${seq}`;
}

export function createInvoice(input: {
  cart: Cart;
  products: Product[];
  method: PaymentMethod;
  customerName: string;
  paid: number;
  seq: number;
  now: Date;
}): Invoice {
  const byId = new Map(input.products.map((p) => [p.id, p]));
  const totals = cartTotals(input.cart, (id) => byId.get(id)?.price ?? 0);
  const paid = Math.min(input.paid, totals.net);
  return {
    number: invoiceNumber(input.seq),
    createdAt: input.now.toISOString(),
    lines: input.cart.lines.map((l) => {
      const p = byId.get(l.productId);
      const price = p?.price ?? 0;
      return { name: p?.name ?? l.productId, qty: l.qty, price, total: price * l.qty };
    }),
    subtotal: totals.subtotal,
    discount: totals.discount,
    net: totals.net,
    method: input.method,
    customerName: input.customerName,
    paid,
    remaining: remainingDue(totals.net, paid),
    // Saved on this device only; nothing has been sent to a server.
    sync: "local",
  };
}
