import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, Phone, Search, UsersRound, Wallet } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { BlueBody, BlueHeader, BottomSheet, EmptyState, Money, Panel, Screen } from "@/components/oyo";
import { CUSTOMERS } from "@/data/demo";
import { customerAccounts, customerSummary, filterCustomers, type CustomerStatus } from "@/domain/customers";
import { formatAmount } from "@/domain/money";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customers")({
  validateSearch: z.object({ q: z.string().optional(), status: z.string().optional() }),
  head: () => ({ meta: [
    { title: "العملاء | OYO Business OS" },
    { name: "description", content: "عرض العملاء والبحث في بياناتهم وأرصدتهم التجريبية في أويو." },
    { property: "og:title", content: "العملاء | OYO Business OS" },
    { property: "og:description", content: "عرض العملاء والبحث في بياناتهم وأرصدتهم التجريبية في أويو." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Customers,
});

function Customers() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const status: CustomerStatus = search.status === "owing" || search.status === "clear" ? search.status : "all";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = customerAccounts(CUSTOMERS).find((customer) => customer.id === selectedId);
  const summary = customerSummary(CUSTOMERS);
  const customers = filterCustomers(CUSTOMERS, q, status);
  const update = (patch: { q?: string; status?: string }) =>
    void navigate({ to: ".", search: (previous) => ({ ...previous, ...patch }), replace: true });

  return (
    <Screen activeTab="more" header={<BlueHeader title="العملاء" icon={<UsersRound className="size-6" />} />}>
      <BlueBody>
        <p className="mb-3 rounded-xl bg-primary-soft p-3 text-xs leading-5 text-primary-deep">بيانات تجريبية · الأرصدة المعروضة ليست حسابات فعلية</p>
        <Panel className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Wallet className="size-5 text-primary" />إجمالي أرصدة العملاء المستحقة</div>
          <Money value={summary.receivables} tone="deep" className="mt-2 block text-3xl" />
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
            <div><p className="text-xs text-muted-foreground">عدد العملاء</p><p className="mt-1 text-xl font-bold">{formatAmount(summary.count)}</p></div>
            <div className="border-s border-border ps-3"><p className="text-xs text-muted-foreground">عملاء عليهم مستحقات</p><p className="mt-1 text-xl font-bold">{formatAmount(summary.owing)}</p></div>
          </div>
        </Panel>
        <label className="mt-4 flex h-12 items-center gap-2 rounded-2xl bg-card px-4 shadow-card">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input aria-label="البحث عن عميل" value={q} onChange={(event) => update({ q: event.target.value })} placeholder="ابحث باسم العميل أو رقم الهاتف..." className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
        </label>
        <div className="mt-3 flex flex-wrap gap-2" aria-label="حالة حساب العميل">
          {([{ id: "all", label: "كل العملاء" }, { id: "owing", label: "عليهم مستحقات" }, { id: "clear", label: "بدون مستحقات" }] as const).map((filter) => (
            <button key={filter.id} type="button" aria-pressed={status === filter.id} onClick={() => update({ status: filter.id })} className={cn("rounded-xl px-3 py-2 text-sm font-semibold", status === filter.id ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>{filter.label}</button>
          ))}
        </div>
        <div className="mb-2 mt-4 flex items-center justify-between"><h2 className="text-lg font-bold">قائمة العملاء</h2><span className="text-xs text-muted-foreground">النتائج: {formatAmount(customers.length)}</span></div>
        <div className="space-y-2">
          {customers.map((customer) => (
            <button key={customer.id} type="button" aria-label={`تفاصيل ${customer.name}`} onClick={() => setSelectedId(customer.id)} className="grid w-full grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-3 text-start shadow-card">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><UsersRound className="size-5" /></span>
              <span className="min-w-0"><span className="block truncate font-bold">{customer.name}</span><span className="mt-1 block text-start text-xs text-muted-foreground" dir="ltr">{customer.phone ?? "لا يوجد رقم هاتف"}</span><span className="mt-2 block text-xs text-muted-foreground">رصيد مستحق <Money value={customer.balance ?? 0} tone={customer.balance ? "out" : "in"} className="ms-1 text-sm" /></span></span>
              <ChevronLeft className="size-5 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
        {customers.length === 0 ? <EmptyState title="لا يوجد عملاء مطابقون للبحث"><button type="button" onClick={() => update({ q: "", status: "all" })} className="font-bold text-primary">إعادة ضبط البحث</button></EmptyState> : null}
        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">عرض فقط · إضافة العملاء وتعديلهم وتسجيل التحصيل غير مفعّلة</p>
      </BlueBody>
      <BottomSheet open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelectedId(null); }} title={selected?.name ?? "تفاصيل العميل"} description="بيانات العميل التجريبية">
        {selected ? <div className="space-y-4">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">رقم العميل</dt><dd dir="ltr">{selected.id}</dd></div>
            <div className="flex justify-between gap-3"><dt className="flex items-center gap-1 text-muted-foreground"><Phone className="size-4" />رقم الهاتف</dt><dd dir="ltr">{selected.phone ?? "غير مسجل"}</dd></div>
            <div className="flex justify-between gap-3 border-t border-border pt-3"><dt>رصيد مستحق</dt><dd><Money value={selected.balance ?? 0} tone={selected.balance ? "out" : "in"} /></dd></div>
          </dl>
          <p className="rounded-xl bg-muted p-3 text-xs leading-5 text-muted-foreground">كشف الحساب والفواتير المرتبطة والتحصيل غير مفعّلة بعد.</p>
          <button type="button" onClick={() => setSelectedId(null)} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground">إغلاق التفاصيل</button>
        </div> : null}
      </BottomSheet>
    </Screen>
  );
}