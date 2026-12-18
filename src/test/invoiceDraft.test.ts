import { describe, expect, it } from "vitest";
import { emptyInvoiceDraft, invoiceDraftReducer as reduce, invoiceDraftTotals } from "@/domain/invoiceDraft";

describe("invoice drafts", () => {
  const line = { id: "sugar", name: "سكر", unit: "1 كجم", qty: 1, price: 500 };
  it("totals quantity times the editable price with a capped discount", () => {
    let draft = reduce(emptyInvoiceDraft, { type: "add", line });
    draft = reduce(draft, { type: "quantity", id: line.id, value: 3 });
    draft = reduce(draft, { type: "discount", value: 100 });
    expect(invoiceDraftTotals(draft)).toEqual({ subtotal: 1500, discount: 100, net: 1400, units: 3 });
    expect(invoiceDraftTotals(reduce(draft, { type: "discount", value: 9000 })).net).toBe(0);
  });
  it("keeps entered purchase prices separate from sale prices", () => {
    let draft = reduce(emptyInvoiceDraft, { type: "add", line: { ...line, price: 0 } });
    expect(invoiceDraftTotals(draft).net).toBe(0);
    draft = reduce(draft, { type: "price", id: line.id, value: 350 });
    expect(invoiceDraftTotals(draft).net).toBe(350);
  });
  it("increments an existing line and removes it at zero quantity", () => {
    let draft = reduce(reduce(emptyInvoiceDraft, { type: "add", line }), { type: "add", line });
    expect(draft.lines).toHaveLength(1);
    expect(draft.lines[0]?.qty).toBe(2);
    draft = reduce(draft, { type: "quantity", id: line.id, value: 0 });
    expect(draft.lines).toEqual([]);
  });
  it("rejects negative or nonfinite money values", () => {
    const draft = reduce(emptyInvoiceDraft, { type: "add", line });
    expect(reduce(draft, { type: "price", id: line.id, value: -5 }).lines[0]?.price).toBe(0);
    expect(reduce(draft, { type: "discount", value: Infinity }).discount).toBe(0);
  });
});