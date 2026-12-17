import { describe, expect, it } from "vitest";

import { addToCart, cartTotals, emptyCart, setDiscount, setQty } from "@/domain/cart";
import { discountAmount } from "@/domain/discount";
import { applyRead, noticeCounts, type Notice } from "@/domain/notifications";
import { validatePayment } from "@/domain/payment";
import { DEFAULT_HOME_SERVICES, toggleHomeService } from "@/domain/services";
import { percentChange } from "@/domain/stats";
import { withBalances } from "@/domain/transactions";
import type { Txn } from "@/domain/types";

const prices: Record<string, number> = { sugar: 500, rice: 1500, oil: 1000 };
const priceOf = (id: string) => prices[id] ?? 0;

describe("cart", () => {
  it("totals the cart from the design: 2 sugar + rice + oil, 100 discount = 3,400 net", () => {
    let cart = addToCart(emptyCart, "sugar", 2);
    cart = addToCart(cart, "rice");
    cart = addToCart(cart, "oil");
    cart = setDiscount(cart, 100);
    expect(cartTotals(cart, priceOf)).toMatchObject({
      lineCount: 3,
      subtotal: 3500,
      discount: 100,
      net: 3400,
    });
  });

  it("never lets the discount push the net below zero", () => {
    const cart = setDiscount(addToCart(emptyCart, "sugar"), 9000);
    expect(cartTotals(cart, priceOf).net).toBe(0);
  });

  it("removes a line when its quantity reaches zero", () => {
    const cart = setQty(addToCart(emptyCart, "sugar"), "sugar", 0);
    expect(cart.lines).toHaveLength(0);
  });
});

describe("payment", () => {
  it("refuses a credit sale to the walk-in cash customer", () => {
    expect(
      validatePayment({ method: "credit", net: 3400, paid: 0, customerId: "cash" }),
    ).not.toBeNull();
  });

  it("refuses a cash sale paid short and accepts one paid in full", () => {
    expect(
      validatePayment({ method: "cash", net: 3400, paid: 3000, customerId: "cash" }),
    ).not.toBeNull();
    expect(validatePayment({ method: "cash", net: 3400, paid: 3400, customerId: "cash" })).toBeNull();
  });
});

describe("home services", () => {
  it("allows at most 6 services on the home screen", () => {
    const result = toggleHomeService(DEFAULT_HOME_SERVICES, "debts");
    expect(result.refused).toBe(true);
    expect(result.active).toHaveLength(6);
  });
});

describe("transactions", () => {
  it("computes each balance from the one before it", () => {
    const txns: Txn[] = [
      { id: "a", kind: "return", title: "", date: "2026-12-09T11:26:00", amount: -600, party: "", partyKind: "customer" },
      { id: "b", kind: "receipt", title: "", date: "2026-12-09T17:24:00", amount: 5000, party: "", partyKind: "customer" },
    ];
    const [newest, oldest] = withBalances(txns, 17750);
    expect(oldest?.balanceAfter).toBe(17150);
    expect(newest?.balanceAfter).toBe(22150);
  });
});

describe("discount", () => {
  it("takes 5% of 95,000 as 4,750, leaving 90,250", () => {
    const amount = discountAmount(95000, "percent", 5);
    expect(amount).toBe(4750);
    expect(95000 - amount).toBe(90250);
  });

  it("never discounts more than the subtotal", () => {
    expect(discountAmount(1000, "fixed", 5000)).toBe(1000);
    expect(discountAmount(1000, "percent", 250)).toBe(1000);
  });
});

describe("notifications", () => {
  const notice = (id: string, read: boolean): Notice => ({ id, kind: "stock", title: "", body: "", minutesAgo: 1, read });
  const list = [notice("a", false), notice("b", false), notice("c", false), notice("d", true), notice("e", true)];

  it("counts 5 notices as 3 unread and 2 read", () => {
    expect(noticeCounts(list)).toEqual({ total: 5, unread: 3, read: 2 });
  });

  it("leaves nothing unread after marking all as read", () => {
    const all = applyRead(list, list.map((n) => n.id));
    expect(noticeCounts(all)).toEqual({ total: 5, unread: 0, read: 5 });
  });
});

describe("stats", () => {
  it("reports today's 18,450 against yesterday's 16,473 as +12%", () => {
    expect(percentChange(18450, 16473)).toBe(12);
  });
});
