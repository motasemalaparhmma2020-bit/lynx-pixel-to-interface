import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/data/demo";
import { filterInventory, inventorySummary } from "@/domain/inventory";

describe("inventory display", () => {
  it("computes units and sale-price value from the displayed products", () => {
    expect(inventorySummary(PRODUCTS)).toEqual({ items: 9, units: 504, saleValue: 311650 });
  });
  it("combines the name search and category", () => {
    expect(filterInventory(PRODUCTS, " سكر ", "grocery", "all").map((p) => p.id)).toEqual(["sugar", "brown-sugar", "fine-sugar", "sugar-cubes"]);
    expect(filterInventory(PRODUCTS, "سكر", "drinks", "all")).toEqual([]);
  });
  it("shows zero-stock products only in the out-of-stock filter", () => {
    const product = PRODUCTS[0];
    if (!product) throw new Error("Missing fixture");
    const rows = [product, { ...product, id: "empty", stock: 0 }];
    expect(filterInventory(rows, "", "all", "out").map((p) => p.id)).toEqual(["empty"]);
    expect(filterInventory(rows, "", "all", "available").map((p) => p.id)).toEqual([product.id]);
  });
});