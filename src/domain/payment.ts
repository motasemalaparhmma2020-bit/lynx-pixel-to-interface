import type { PaymentMethod } from "./types";

export const CASH_CUSTOMER_ID = "cash";

export function defaultPaid(method: PaymentMethod, net: number): number {
  return method === "credit" ? 0 : net;
}

export function remainingDue(net: number, paid: number): number {
  return Math.max(0, net - paid);
}

export function changeDue(net: number, paid: number): number {
  return Math.max(0, paid - net);
}

/** Returns an Arabic message when the sale cannot be confirmed, otherwise null. */
export function validatePayment(input: {
  method: PaymentMethod;
  net: number;
  paid: number;
  customerId: string;
}): string | null {
  if (input.net <= 0) return "السلة فارغة";
  if (input.method === "credit") {
    if (input.customerId === CASH_CUSTOMER_ID) return "البيع الآجل يحتاج اختيار عميل مسجّل";
    return null;
  }
  if (input.paid < input.net) return "المبلغ المدفوع أقل من الصافي، اختر «آجل» للبيع بالدين";
  return null;
}
