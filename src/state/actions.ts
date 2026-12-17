import { PRODUCTS } from "@/data/demo";
import type { BusinessProfile } from "@/domain/business";
import { addToCart, emptyCart, removeLine, setDiscount, setQty } from "@/domain/cart";
import { createInvoice } from "@/domain/invoice";
import { CASH_CUSTOMER_ID } from "@/domain/payment";
import type { ServiceId } from "@/domain/services";
import type { Invoice, PaymentMethod } from "@/domain/types";

import { getState, setState } from "./store";

export const addProduct = (id: string) => setState({ cart: addToCart(getState().cart, id) });
export const changeQty = (id: string, qty: number) =>
  setState({ cart: setQty(getState().cart, id, qty) });
export const removeProduct = (id: string) => setState({ cart: removeLine(getState().cart, id) });
export const applyDiscount = (amount: number) =>
  setState({ cart: setDiscount(getState().cart, amount) });

export function confirmSale(input: {
  method: PaymentMethod;
  customerName: string;
  paid: number;
}): Invoice {
  const s = getState();
  const invoice = createInvoice({
    cart: s.cart,
    products: PRODUCTS,
    method: input.method,
    customerName: input.customerName,
    paid: input.paid,
    seq: s.invoiceSeq,
    now: new Date(),
  });
  setState({ lastInvoice: invoice, invoiceSeq: s.invoiceSeq + 1, cart: emptyCart, saleCustomerId: CASH_CUSTOMER_ID });
  return invoice;
}

export const saveHomeServices = (ids: ServiceId[]) => setState({ homeServices: ids });
export const setBranch = (id: string) => setState({ branchId: id });

export function toggleFavorite(id: string) {
  const { favorites } = getState();
  setState({
    favorites: favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id],
  });
}

export const setSaleCustomer = (id: string) => setState({ saleCustomerId: id });
export const saveBusiness = (profile: BusinessProfile) => setState({ business: profile });

export function markNoticesRead(ids: string[]) {
  const { readNotices } = getState();
  setState({ readNotices: [...new Set([...readNotices, ...ids])] });
}
