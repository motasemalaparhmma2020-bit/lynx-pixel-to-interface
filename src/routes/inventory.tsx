import { createFileRoute } from "@tanstack/react-router";
import { Boxes, ChevronLeft, Package, Search, Store } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { BlueBody, BlueHeader, BottomSheet, Chip, EmptyState, Money, Panel, Screen } from "@/components/oyo";
import { CATEGORIES, PRODUCTS } from "@/data/demo";
import { filterInventory, inventorySummary } from "@/domain/inventory";
import { formatAmount } from "@/domain/money";

export const Route = createFileRoute("/inventory")({
  validateSearch: z.object({
    q: z.string().default("").catch(""),
    category: z.string().default("all").catch("all"),
    status: z.string().default("all").catch("all"),
  }),
  head: () => ({ meta: [
    { title: "المخزون | OYO Business OS" },
    { name: "description", content: "استعراض الأصناف وكمياتها وأسعار البيع في مخزون أويو التجريبي." },
    { property: "og:title", content: "المخزون | OYO Business OS" },
    { property: "og:description", content: "استعراض الأصناف وكمياتها وأسعار البيع في مخزون أويو التجريبي." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Inventory,
});

function Inventory() {
  const { q, category: rawCategory, status: rawStatus } = Route.useSearch();
  const navigate = Route.useNavigate();
  const category = CATEGORIES.some((c) => c.id === rawCategory) ? rawCategory : "all";
  const status = ["available", "out"].includes(rawStatus) ? rawStatus : "all";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = PRODUCTS.find((p) => p.id === selectedId);
  const summary = inventorySummary(PRODUCTS);
  const products = filterInventory(PRODUCTS, q, category, status);
  const update = (patch: { q?: string; category?: string; status?: string }) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });

  return (
    <Screen activeTab="inventory" header={<BlueHeader title="المخزون" icon={<Boxes className="size-6" />} />}>
      <BlueBody>
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-primary-soft p-3 text-xs text-primary-deep">
          <Store className="size-4 shrink-0" />
          بيانات تجريبية موحدة · ليست أرصدة فعلية للفروع
        </div>
        <Panel className="p-4">
          <p className="text-sm text-muted-foreground">قيمة المخزون بأسعار البيع</p>
          <Money value={summary.saleValue} tone="deep" className="mt-1 block text-3xl" />
          <p className="mt-1 text-xs text-muted-foreground">ليست تكلفة شراء أو قيمة محاسبية</p>
          <div className="mt-4 grid grid-cols-2 divide-x divide-x-reverse divide-border border-t border-border pt-3">
            <div><p className="text-xs text-muted-foreground">عدد الأصناف</p><p className="text-xl font-bold" dir="ltr">{formatAmount(summary.items)}</p></div>
            <div className="ps-4"><p className="text-xs text-muted-foreground">إجمالي وحدات البيع</p><p className="text-xl font-bold" dir="ltr">{formatAmount(summary.units)}</p></div>
          </div>
        </Panel>
        <label className="mt-4 flex h-12 items-center gap-2 rounded-2xl bg-card px-4 shadow-card">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input aria-label="البحث في المخزون" placeholder="ابحث باسم الصنف أو رمزه..." value={q} onChange={(e) => update({ q: e.target.value })} className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
        </label>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-2" aria-label="فئات المخزون">
          <Chip active={category === "all"} onClick={() => update({ category: "all" })}>كل الفئات</Chip>
          {CATEGORIES.map((c) => <Chip key={c.id} active={category === c.id} onClick={() => update({ category: c.id })}>{c.label}</Chip>)}
        </div>
        <div className="mt-2 flex flex-wrap gap-2" aria-label="حالة المخزون">
          {[{ id: "all", label: "كل الحالات" }, { id: "available", label: "متوفر" }, { id: "out", label: "نفد المخزون" }].map((s) =>
            <button key={s.id} type="button" aria-pressed={status === s.id} onClick={() => update({ status: s.id })} className={`rounded-lg px-3 py-2 text-xs font-semibold ${status === s.id ? "bg-primary-soft text-primary" : "text-muted-foreground"}`}>{s.label}</button>,
          )}
        </div>
        <div className="mb-2 mt-4 flex items-center justify-between"><h2 className="text-lg font-bold">الأصناف</h2><span className="text-xs text-muted-foreground">{formatAmount(products.length)} أصناف</span></div>
        <div className="space-y-2">
          {products.map((p, index) => (
            <button key={p.id} type="button" aria-label={`تفاصيل ${p.name}`} onClick={() => setSelectedId(p.id)} className="grid w-full grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-3 text-start shadow-card">
              <img src={p.image} alt="" width={64} height={64} loading={index > 2 ? "lazy" : "eager"} fetchPriority={index === 0 ? "high" : "auto"} className="size-16 rounded-xl bg-muted object-contain" />
              <div className="min-w-0"><h3 className="truncate font-bold">{p.name}</h3><p className="text-xs text-muted-foreground">{p.unit}</p><Money value={p.price} className="text-sm" /></div>
              <div className="flex items-center gap-1"><div className="text-end"><p className="text-lg font-bold text-primary" dir="ltr">{formatAmount(p.stock)}</p><p className="text-xs text-muted-foreground">وحدة متوفرة</p></div><ChevronLeft className="size-4 text-muted-foreground" /></div>
            </button>
          ))}
        </div>
        {products.length === 0 ? <EmptyState title="لا توجد أصناف مطابقة"><button type="button" className="text-sm font-bold text-primary" onClick={() => update({ q: "", category: "all", status: "all" })}>إعادة ضبط البحث</button></EmptyState> : null}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><Package className="size-4" />عرض فقط · الجرد وتعديل الكميات غير مفعّلين</p>
      </BlueBody>
      <BottomSheet open={!!selected} onOpenChange={(open) => { if (!open) setSelectedId(null); }} title={selected?.name ?? "تفاصيل الصنف"} description="بيانات الصنف التجريبية">
        {selected ? <dl className="space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">رمز الصنف</dt><dd dir="ltr">{selected.id}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">الفئة</dt><dd>{CATEGORIES.find((c) => c.id === selected.category)?.label}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">وحدة البيع</dt><dd>{selected.unit}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">الكمية المتوفرة</dt><dd dir="ltr">{formatAmount(selected.stock)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">سعر البيع</dt><dd><Money value={selected.price} /></dd></div>
          <div className="flex justify-between border-t border-border pt-3"><dt>القيمة بسعر البيع</dt><dd><Money value={selected.stock * selected.price} tone="deep" /></dd></div>
          <button type="button" onClick={() => setSelectedId(null)} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground">إغلاق التفاصيل</button>
        </dl> : null}
      </BottomSheet>
    </Screen>
  );
}