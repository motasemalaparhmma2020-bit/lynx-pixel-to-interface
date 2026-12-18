import { Box, ChevronDown, Eye, FileText, Plus, ReceiptText, Trash2 } from "lucide-react";
import { useState } from "react";
import { CUSTOMERS, PRODUCTS, STORE_NAME } from "@/data/demo";
import { invoiceDraftTotals } from "@/domain/invoiceDraft";
import { formatAmount } from "@/domain/money";
import { useInvoiceDraft } from "@/state/useInvoiceDraft";
import { BigButton, EmptyState, Money, Panel } from "./Primitives";
import { BlueBody, BlueHeader } from "./Headers";
import { BottomSheet, SheetOptions } from "./BottomSheet";
import { QtyStepper } from "./QtyStepper";
import { Screen } from "./Screen";

export function InvoiceEditor({ kind }: { kind: "sale" | "purchase" }) {
  const sale = kind === "sale";
  const title = sale ? "فاتورة بيع" : "فاتورة شراء";
  const { draft, dispatch } = useInvoiceDraft();
  const totals = invoiceDraftTotals(draft);
  const [sheet, setSheet] = useState<"items" | "customer" | "preview" | null>(null);
  const party = draft.party || (sale ? "عميل نقدي" : "");
  const canPreview = draft.lines.length > 0 && draft.lines.every((l) => l.price > 0) && !!party.trim() && !(sale && draft.method === "credit" && party === "عميل نقدي");
  const inputClass = "mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-hidden focus:border-primary";

  return <Screen activeTab="sales" header={<BlueHeader title={title} icon={sale ? <ReceiptText className="size-6" /> : <Box className="size-6" />} />} footer={<BigButton disabled={!canPreview} onClick={() => setSheet("preview")}><Eye className="size-5" />معاينة الفاتورة</BigButton>}>
    <BlueBody>
      <p className="mb-3 rounded-xl bg-primary-soft p-3 text-xs leading-relaxed text-primary-deep">واجهة تجريبية · المسودة مؤقتة ولا تُحفظ عند مغادرة الصفحة. لا تؤثر على المخزون أو الحسابات.</p>
      <Panel className="p-4">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">بيانات الفاتورة</h2><span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">مسودة</span></div>
        {sale ? <><p className="text-xs text-muted-foreground">العميل</p><button type="button" onClick={() => setSheet("customer")} className="mt-1 flex h-11 w-full items-center justify-between rounded-xl border border-border bg-background px-3 text-sm"><span>{party}</span><ChevronDown className="size-4 text-primary" /></button></> : <label className="block text-xs text-muted-foreground">اسم المورد<input className={inputClass} value={draft.party} placeholder="أدخل اسم المورد" onChange={(e) => dispatch({ type: "party", value: e.target.value })} /></label>}
        <div className="mt-3"><p className="mb-1 text-xs text-muted-foreground">نوع التعامل</p><div className="grid grid-cols-2 gap-2">{[{ id: "cash" as const, label: "نقدي" }, { id: "credit" as const, label: "آجل" }].map((m) => <button type="button" key={m.id} aria-pressed={draft.method === m.id} onClick={() => dispatch({ type: "method", value: m.id })} className={`rounded-xl border py-2 text-sm font-bold ${draft.method === m.id ? "border-primary bg-primary-soft text-primary" : "border-border text-muted-foreground"}`}>{m.label}</button>)}</div></div>
        {sale && draft.method === "credit" && party === "عميل نقدي" ? <p role="alert" className="mt-2 text-xs text-destructive">اختر عميلاً مسجلاً للمعاملة الآجلة.</p> : null}
      </Panel>
      <div className="mb-2 mt-4 flex items-center justify-between"><h2 className="text-lg font-bold">أصناف الفاتورة <span className="text-sm text-muted-foreground">({formatAmount(draft.lines.length)})</span></h2><button type="button" onClick={() => setSheet("items")} className="flex items-center gap-1 rounded-xl bg-primary-soft px-3 py-2 text-sm font-bold text-primary"><Plus className="size-4" />إضافة صنف</button></div>
      {draft.lines.length === 0 ? <Panel><EmptyState title="لم تضف أصنافاً بعد"><FileText className="size-8 text-primary" /><p className="text-xs text-muted-foreground">ابدأ بإضافة صنف لتكوين الفاتورة</p></EmptyState></Panel> : <div className="space-y-2">{draft.lines.map((l) => <Panel key={l.id} className="p-3"><div className="flex items-center justify-between"><div className="min-w-0"><h3 className="truncate font-bold">{l.name}</h3><p className="text-xs text-muted-foreground">{l.unit}</p></div><button type="button" aria-label={`حذف ${l.name}`} onClick={() => dispatch({ type: "remove", id: l.id })} className="p-2 text-destructive"><Trash2 className="size-4" /></button></div><div className="mt-2 grid grid-cols-2 items-end gap-3"><label className="text-xs text-muted-foreground">{sale ? "سعر البيع" : "سعر الشراء"}<input aria-label={`سعر ${l.name}`} type="number" min="0" step="1" inputMode="numeric" dir="ltr" className={inputClass} value={l.price || ""} placeholder="0" onChange={(e) => dispatch({ type: "price", id: l.id, value: Number(e.target.value) })} /></label><div className="pb-1"><p className="mb-2 text-xs text-muted-foreground">الكمية</p><QtyStepper value={l.qty} onChange={(value) => dispatch({ type: "quantity", id: l.id, value })} /></div></div><div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-sm"><span className="text-muted-foreground">إجمالي الصنف</span><Money value={l.qty * l.price} /></div></Panel>)}</div>}
      {!sale ? <p className="mt-2 text-xs text-muted-foreground">أدخل أسعار الشراء بنفسك؛ لا نستخدم أسعار البيع كتكلِفة شراء.</p> : null}
      <Panel className="mt-3 p-4">
        <div className="flex items-center justify-between text-sm"><span>الإجمالي الفرعي</span><Money value={totals.subtotal} /></div>
        <label className="mt-3 block text-xs text-muted-foreground">خصم الفاتورة (ريال)<input type="number" min="0" step="1" inputMode="numeric" dir="ltr" className={inputClass} value={draft.discount || ""} placeholder="0" onChange={(e) => dispatch({ type: "discount", value: Number(e.target.value) })} /></label>
        {draft.discount > totals.subtotal ? <p className="mt-1 text-xs text-muted-foreground">الخصم المطبق لا يتجاوز الإجمالي الفرعي.</p> : null}
        <div className="mt-3 flex justify-between text-sm"><span>الخصم المطبق</span><Money value={-totals.discount} tone="out" /></div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-primary-soft p-3"><span className="font-bold text-primary-deep">صافي الفاتورة</span><Money value={totals.net} tone="deep" className="text-xl" /></div>
        <p className="mt-2 text-xs text-muted-foreground">بدون ضريبة · هذه المعاينة لا تسجل دفعاً أو ديناً</p>
      </Panel>
      <label className="mt-3 block text-sm font-semibold">ملاحظات<textarea value={draft.notes} onChange={(e) => dispatch({ type: "notes", value: e.target.value })} placeholder="ملاحظات على الفاتورة (اختياري)" className="mt-2 min-h-20 w-full rounded-2xl border border-border bg-card p-3 text-sm outline-hidden focus:border-primary" /></label>
    </BlueBody>
    <BottomSheet open={sheet === "items"} onOpenChange={(open) => { if (!open) setSheet(null); }} title="إضافة صنف للفاتورة" description="اختر من الأصناف التجريبية">
      <div className="max-h-[50dvh] overflow-y-auto divide-y divide-border">{PRODUCTS.map((p) => <button key={p.id} type="button" aria-label={`إضافة ${p.name}`} className="flex w-full items-center justify-between py-3 text-start" onClick={() => { dispatch({ type: "add", line: { id: p.id, name: p.name, unit: p.unit, qty: 1, price: sale ? p.price : 0 } }); setSheet(null); }}><div><p className="font-bold">{p.name}</p><p className="text-xs text-muted-foreground">{p.unit}</p></div><Plus className="size-5 text-primary" /></button>)}</div>
    </BottomSheet>
    <BottomSheet open={sheet === "customer"} onOpenChange={(open) => { if (!open) setSheet(null); }} title="اختر العميل" description="عملاء تجريبيون"><SheetOptions options={CUSTOMERS.map((c) => ({ value: c.name, label: c.name }))} value={party} onSelect={(value) => { dispatch({ type: "party", value }); setSheet(null); }} /></BottomSheet>
    <BottomSheet open={sheet === "preview"} onOpenChange={(open) => { if (!open) setSheet(null); }} title={`معاينة ${title}`} description="معاينة فقط وليست فاتورة معتمدة أو محفوظة">
      <div className="max-h-[60dvh] overflow-y-auto"><div className="mb-3 text-center"><p className="font-bold">{STORE_NAME}</p><p className="text-xs text-muted-foreground">مسودة {title} · {draft.method === "cash" ? "نقدي" : "آجل"}</p></div><p className="mb-3 text-sm">{sale ? "العميل" : "المورد"}: {party}</p><div className="divide-y divide-border">{draft.lines.map((l) => <div key={l.id} className="flex items-center justify-between gap-2 py-2"><div className="min-w-0"><p className="truncate text-sm font-semibold">{l.name}</p><p className="text-xs text-muted-foreground" dir="ltr">{formatAmount(l.qty)} × {formatAmount(l.price)}</p></div><Money value={l.qty * l.price} className="text-sm" /></div>)}</div><div className="mt-3 space-y-2 border-t border-border pt-3 text-sm"><div className="flex justify-between"><span>الإجمالي الفرعي</span><Money value={totals.subtotal} /></div><div className="flex justify-between"><span>الخصم</span><Money value={-totals.discount} tone="out" /></div><div className="flex justify-between"><span className="font-bold">الصافي</span><Money value={totals.net} tone="deep" /></div></div>{draft.notes ? <p className="mt-3 whitespace-pre-wrap break-words text-xs text-muted-foreground">{draft.notes}</p> : null}<p className="mt-4 rounded-xl bg-muted p-3 text-xs text-muted-foreground">لا يوجد حفظ أو ترحيل محاسبي أو تحديث للمخزون في هذه الواجهة.</p></div>
      <BigButton className="mt-3" variant="outline" onClick={() => setSheet(null)}>العودة للتعديل</BigButton>
    </BottomSheet>
  </Screen>;
}