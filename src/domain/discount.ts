export type DiscountMode = "percent" | "fixed";

/** Discount as an amount. Never negative and never more than the subtotal. */
export function discountAmount(subtotal: number, mode: DiscountMode, value: number): number {
  if (!(value > 0) || subtotal <= 0) return 0;
  const raw = mode === "percent" ? Math.round((subtotal * Math.min(value, 100)) / 100) : Math.round(value);
  return Math.min(raw, subtotal);
}
