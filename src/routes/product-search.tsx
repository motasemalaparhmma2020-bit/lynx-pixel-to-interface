import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Package, ScanBarcode, Search, Star, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { BlueBody, BlueHeader, BottomSheet, comingSoon, EmptyState, Money, Screen, SheetOptions } from "@/components/oyo";
import { CATEGORIES, PRODUCTS } from "@/data/demo";
import type { CategoryId, Product } from "@/domain/types";
import { cn } from "@/lib/utils";
import { addProduct, toggleFavorite } from "@/state/actions";
import { useAppState } from "@/state/store";

export const Route = createFileRoute("/product-search")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q ? { q } : {};
  },
  head: () => ({
    meta: [
      { title: "البحث عن الأصناف | OYO Business OS" },
      { name: "description", content: "ابحث عن صنف بالاسم، رتّب النتائج وأضفها إلى السلة." },
      { property: "og:title", content: "البحث عن الأصناف | OYO Business OS" },
      { property: "og:description", content: "ابحث عن صنف بالاسم، رتّب النتائج وأضفها إلى السلة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProductSearch,
});

type Sort = "popular" | "price-asc" | "price-desc" | "name";
const SORTS: { value: Sort; label: string }[] = [
  { value: "popular", label: "الأكثر استخدامًا" },
  { value: "price-asc", label: "السعر: من الأقل" },
  { value: "price-desc", label: "السعر: من الأعلى" },
  { value: "name", label: "الاسم" },
];

const sorters: Record<Sort, (a: Product, b: Product) => number> = {
  popular: (a, b) => a.popularity - b.popularity,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, "ar"),
};

function ProductSearch() {
  const navigate = Route.useNavigate();
  const search = Route.useSearch();
  const [query, setQuery] = useState(search.q ?? "");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [sort, setSort] = useState<Sort>("popular");
  const [sheet, setSheet] = useState<"category" | "sort" | null>(null);
  const cart = useAppState((s) => s.cart);
  const favorites = useAppState((s) => s.favorites);

  const updateQuery = (value: string) => {
    setQuery(value);
    const q = value.trim();
    void navigate({ to: ".", search: q ? { q } : {}, replace: true });
  };

  const q = query.trim();
  const results = PRODUCTS.filter(
    (p) => (category === "all" || p.category === category) && (!q || p.name.includes(q)),
  ).sort(sorters[sort]);
  const select = "flex h-11 flex-1 items-center justify-between rounded-xl border border-border bg-card px-3 text-sm font-medium shadow-card";

  return (
    <Screen activeTab="sales" header={<BlueHeader title="البحث عن الأصناف" icon={<Package className="size-7" />} />}>
      <BlueBody>
        <div className="flex gap-2">
          <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-border bg-card ps-1.5 pe-3 shadow-card">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Search className="size-5" />
            </span>
            <input
              autoFocus
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="اكتب اسم الصنف"
              className="min-w-0 flex-1 bg-transparent font-bold outline-hidden placeholder:font-normal placeholder:text-muted-foreground"
            />
            {query ? (
              <button type="button" aria-label="مسح البحث" onClick={() => updateQuery("")}>
                <X className="size-5 text-muted-foreground" />
              </button>
            ) : null}
          </label>
          <button
            type="button"
            aria-label="مسح الباركود"
            onClick={() => comingSoon("مسح الباركود")}
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-card"
          >
            <ScanBarcode className="size-6" />
          </button>
        </div>

        <div className="mt-3 flex gap-2">
          <button type="button" className={select} onClick={() => setSheet("category")}>
            {category === "all" ? "كل الفئات" : CATEGORIES.find((c) => c.id === category)?.label}
            <ChevronDown className="size-4" />
          </button>
          <button type="button" className={select} onClick={() => setSheet("sort")}>
            <span className="truncate">الترتيب: {SORTS.find((s) => s.value === sort)?.label}</span>
            <ChevronDown className="size-4 shrink-0" />
          </button>
        </div>

        <h2 className="mb-2 mt-4 text-lg font-bold">
          {q ? "نتائج البحث" : "كل الأصناف"} <span dir="ltr">({results.length})</span>
        </h2>
        {results.length === 0 ? <EmptyState title="لا يوجد صنف مطابق" /> : null}
        <div className="space-y-2">
          {results.map((p) => {
            const inCart = cart.lines.find((l) => l.productId === p.id);
            const isFav = favorites.includes(p.id);
            return (
              <div
                key={p.id}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-2 shadow-card",
                  inCart ? "border-primary/30 bg-primary-soft" : "border-border bg-card",
                )}
              >
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-3 text-start"
                  onClick={() => {
                    addProduct(p.id);
                    toast.success(`أُضيف «${p.name}» إلى السلة`);
                  }}
                >
                  <img src={p.image} alt={p.name} width={400} height={400} loading="lazy" className="size-14 shrink-0 rounded-xl bg-card object-contain" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-bold">{p.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {CATEGORIES.find((c) => c.id === p.category)?.label} · {p.unit}
                      {inCart ? ` · في السلة: ${inCart.qty}` : ""}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <Money value={p.price} className="text-base" />
                    <span className="rounded-md bg-success-soft px-2 py-0.5 text-xs font-bold text-success">
                      متوفر: {p.stock}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={isFav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
                  aria-pressed={isFav}
                  onClick={() => toggleFavorite(p.id)}
                  className="p-1 text-primary"
                >
                  <Star className="size-6" fill={isFav ? "currentColor" : "none"} />
                </button>
              </div>
            );
          })}
        </div>
      </BlueBody>

      <BottomSheet open={sheet === "category"} onOpenChange={(o) => setSheet(o ? "category" : null)} title="الفئة">
        <SheetOptions<CategoryId | "all">
          options={[{ value: "all", label: "كل الفئات" }, ...CATEGORIES.map((c) => ({ value: c.id, label: c.label }))]}
          value={category}
          onSelect={(v) => {
            setCategory(v);
            setSheet(null);
          }}
        />
      </BottomSheet>
      <BottomSheet open={sheet === "sort"} onOpenChange={(o) => setSheet(o ? "sort" : null)} title="الترتيب">
        <SheetOptions
          options={SORTS}
          value={sort}
          onSelect={(v) => {
            setSort(v);
            setSheet(null);
          }}
        />
      </BottomSheet>
    </Screen>
  );
}
