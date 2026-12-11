export const CURRENCY = "ريال";

export function formatAmount(value: number): string {
  return Math.abs(Math.round(value)).toLocaleString("en-US");
}
