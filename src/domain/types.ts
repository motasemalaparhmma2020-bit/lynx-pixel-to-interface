// Pure business types. No React, no DOM: this folder ports to Lynx unchanged.
export type CategoryId = "grocery" | "drinks" | "canned" | "cleaning";

export type Product = {
  id: string;
  name: string;
  unit: string;
  category: CategoryId;
  price: number;
  stock: number;
  /** Lower number = used more often. */
  popularity: number;
  image: string;
};

export type CartLine = { productId: string; qty: number };
export type Cart = { lines: CartLine[]; discount: number; freebies: number };

export type PaymentMethod = "cash" | "credit" | "wallet";

/** Offline-first lifecycle of an operation. */
export type SyncStatus = "local" | "pending" | "sent" | "confirmed";

export type Customer = { id: string; name: string; phone?: string; /** Amount the customer owes. */ balance?: number };

export type InvoiceLine = { name: string; qty: number; price: number; total: number };

export type Invoice = {
  number: string;
  createdAt: string;
  lines: InvoiceLine[];
  subtotal: number;
  discount: number;
  net: number;
  method: PaymentMethod;
  customerName: string;
  paid: number;
  remaining: number;
  sync: SyncStatus;
};

export type TxnKind = "sale" | "purchase" | "receipt" | "payment" | "return";

export type Txn = {
  id: string;
  kind: TxnKind;
  title: string;
  /** ISO date-time. */
  date: string;
  /** Signed: positive = money in, negative = money out. */
  amount: number;
  party: string;
  partyKind: "branch" | "supplier" | "customer" | "company";
};

export type TxnWithBalance = Txn & { balanceAfter: number };
