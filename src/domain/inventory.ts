import type { Product } from "./types";

export function inventorySummary(products: Product[]) {
  return {
    items: products.length,
    units: products.reduce((sum, product) => sum + product.stock, 0),
    saleValue: products.reduce((sum, product) => sum + product.stock * product.price, 0),
  };
}

export function filterInventory(products: Product[], query: string, category: string, status: string) {
  const q = query.trim().toLocaleLowerCase();
  return products.filter((product) =>
    (!q || `${product.name} ${product.id}`.toLocaleLowerCase().includes(q)) &&
    (category === "all" || product.category === category) &&
    (status === "all" || (status === "available" ? product.stock > 0 : product.stock === 0)),
  );
}