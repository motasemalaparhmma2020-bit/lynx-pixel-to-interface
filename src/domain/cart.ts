import type { Cart, CartLine } from "./types";

export const emptyCart: Cart = { lines: [], discount: 0, freebies: 0 };

export function addToCart(cart: Cart, productId: string, qty = 1): Cart {
  const existing = cart.lines.find((l) => l.productId === productId);
  const lines: CartLine[] = existing
    ? cart.lines.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l))
    : [...cart.lines, { productId, qty }];
  return { ...cart, lines };
}

/** A quantity of zero or less removes the line. */
export function setQty(cart: Cart, productId: string, qty: number): Cart {
  if (qty <= 0) return removeLine(cart, productId);
  return {
    ...cart,
    lines: cart.lines.map((l) => (l.productId === productId ? { ...l, qty } : l)),
  };
}

export function removeLine(cart: Cart, productId: string): Cart {
  const lines = cart.lines.filter((l) => l.productId !== productId);
  return { ...cart, lines, discount: lines.length === 0 ? 0 : cart.discount };
}

export function setDiscount(cart: Cart, amount: number): Cart {
  return { ...cart, discount: Math.max(0, Math.round(amount) || 0) };
}

export type CartTotals = {
  lineCount: number;
  unitCount: number;
  subtotal: number;
  discount: number;
  net: number;
};

/** The discount never exceeds the subtotal, so the net is never negative. */
export function cartTotals(cart: Cart, priceOf: (productId: string) => number): CartTotals {
  const subtotal = cart.lines.reduce((sum, l) => sum + l.qty * priceOf(l.productId), 0);
  const discount = Math.min(cart.discount, subtotal);
  return {
    lineCount: cart.lines.length,
    unitCount: cart.lines.reduce((sum, l) => sum + l.qty, 0),
    subtotal,
    discount,
    net: subtotal - discount,
  };
}
