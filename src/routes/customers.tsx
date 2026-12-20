import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, Phone, Plus, Search, UsersRound, Wallet } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { BlueBody, BlueHeader, BottomSheet, EmptyState, Money, Panel, Screen } from "@/components/oyo";
import { CUSTOMERS } from "@/data/demo";
import { customerAccounts, customerSummary, filterCustomers, type CustomerStatus } from "@/domain/customers";
import { formatAmount } from "@/domain/money";
import { cn } from "@/lib/utils";
import { listCustomerAccounts } from "@/lib/customers.functions";
import { useCustomerSession } from "@/state/CustomerSession";
import { CustomerForm } from "@/components/oyo/CustomerForm";
import { CustomerSignIn } from "@/components/oyo/CustomerSignIn";
import type { CustomerForm as FormValues } from "@/domain/customerForm";

export const Route = createFileRoute("/customers")({
  validateSearch: z.object({ q: z.string().optional(), status: z.string().optional(), source: z.string().optional(), page: z.number().optional() }),
  head: () => ({ meta: [
    { title: "العملاء | OYO Business OS" },
    { name: "description", content: "البحث عن العملاء وإضافة بياناتهم وتعديلها في حسابك الخاص، مع عرض تجريبي للأرصدة." },
    { property: "og:title", content: "العملاء | OYO Business OS" },
    { property: "og:description", content: "البحث عن العملاء وإضافة بياناتهم وتعديلها في حسابك الخاص، مع عرض تجريبي للأرصدة." },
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
  const { userId, ready, signOut } = useCustomerSession();
  const mine = search.source === "mine" || (search.source !== "demo" && Boolean(userId));
  const page = Number.isFinite(search.page) ? Math.min(100000, Math.max(1, Math.floor(search.page ?? 1))) : 1;
  const list = useServerFn(listCustomerAccounts);
  const saved = useQuery({
    queryKey: ["customer-accounts", userId, q, page],
    queryFn: () => list({ data: { q: q.slice(0, 100), page } }),
    enabled: ready && Boolean(userId) && mine,
    retry: false,
  });
  const [form, setForm] = useState<FormValues | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = (mine ? saved.data?.rows ?? [] : customerAccounts(CUSTOMERS)).find((customer) => customer.id === selectedId);
  const summary = customerSummary(CUSTOMERS);
  const customers = mine ? saved.data?.rows ?? [] : filterCustomers(CUSTOMERS, q, status);
  const update = (patch: { q?: string; status?: string; source?: string; page?: number }) =>
    void navigate({ to: ".", search: (previous) => ({ ...previous, ...patch }), replace: true });

  return (
    <Screen activeTab="more" header={<BlueHeader title="العملاء" icon={<UsersRound className="size-6" />} />}>
      <BlueBody>
        <div className="mb-3 flex gap-2">
          <button type="button" aria-pressed={!mine} onClick={() => { setSelectedId(null); update({ source: "demo", q: "", page: 1 }); }} className={cn("flex-1 rounded-xl py-2 text-sm font-bold", !mine ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>بيانات تجريبية</button>
          <button type="button" aria-pressed={mine} onClick={() => { setSelectedId(null); update({ source: "mine", q: "", page: 1 }); }} className={cn("flex-1 rounded-xl py-2 text-sm font-bold", mine ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>عملائي</button>
        </div>
        <p className="mb-3 rounded-xl bg-primary-soft p-3 text-xs leading-5 text-primary-deep">{mine ? "بيانات خاصة بحسابك · لا تُشارك مع الحسابات الأخرى" : "بيانات تجريبية · الأرصدة المعروضة ليست حسابات فعلية"}</p>
        {mine ? <Panel className="mb-3 p-4"><p className="text-sm text-muted-foreground">عدد العملاء المحفوظين المطابقين للبحث</p><p className="mt-1 text-3xl font-bold text-primary">{saved.isSuccess ? formatAmount(saved.data.count) : "—"}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">حفظ بيانات الاتصال فقط؛ أرصدة الحسابات والفواتير غير مرتبطة بعد.</p>{userId ? <button type="button" onClick={() => { void signOut().catch((error: unknown) => toast.error(error instanceof Error ? error.message : "تعذر تسجيل الخروج")); }} className="mt-3 text-xs font-bold text-primary">تسجيل الخروج</button> : <CustomerSignIn />}</Panel> : <>
        <Panel className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Wallet className="size-5 text-primary" />إجمالي أرصدة العملاء المستحقة</div>
          <Money value={summary.receivables} tone="deep" className="mt-2 block text-3xl" />
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
            <div><p className="text-xs text-muted-foreground">عدد العملاء</p><p className="mt-1 text-xl font-bold">{formatAmount(summary.count)}</p></div>
            <div className="border-s border-border ps-3"><p className="text-xs text-muted-foreground">عملاء عليهم مستحقات</p><p className="mt-1 text-xl font-bold">{formatAmount(summary.owing)}</p></div>
          </div>
        </Panel>
        </>}
        <button type="button" onClick={() => setForm({ name: "", phone: "" })} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-bold text-primary-foreground"><Plus className="size-5" />إضافة عميل</button>
        <label className="mt-4 flex h-12 items-center gap-2 rounded-2xl bg-card px-4 shadow-card">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input aria-label="البحث عن عميل" maxLength={100} value={q} onChange={(event) => update({ q: event.target.value, page: 1 })} placeholder="ابحث باسم العميل أو رقم الهاتف..." className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
        </label>
        {!mine ? <div className="mt-3 flex flex-wrap gap-2" aria-label="حالة حساب العميل">
          {([{ id: "all", label: "كل العملاء" }, { id: "owing", label: "عليهم مستحقات" }, { id: "clear", label: "بدون مستحقات" }] as const).map((filter) => (
            <button key={filter.id} type="button" aria-pressed={status === filter.id} onClick={() => update({ status: filter.id })} className={cn("rounded-xl px-3 py-2 text-sm font-semibold", status === filter.id ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>{filter.label}</button>
          ))}
        </div> : null}
        <div className="mb-2 mt-4 flex items-center justify-between"><h2 className="text-lg font-bold">قائمة العملاء</h2><span className="text-xs text-muted-foreground">النتائج: {formatAmount(customers.length)}</span></div>
        <div className="space-y-2">
          {mine && userId && saved.isPending ? <p role="status" className="py-4 text-center text-sm text-muted-foreground">جارٍ تحميل العملاء...</p> : null}
          {mine && saved.isError ? <div role="alert" className="rounded-xl bg-card p-3 text-sm"><p>{saved.error.message}</p><button type="button" onClick={() => void saved.refetch()} className="mt-2 font-bold text-primary">إعادة المحاولة</button></div> : null}
          {customers.map((customer) => (
            <button key={customer.id} type="button" aria-label={`تفاصيل ${customer.name}`} onClick={() => setSelectedId(customer.id)} className="grid w-full grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-3 text-start shadow-card">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><UsersRound className="size-5" /></span>
              <span className="min-w-0"><span className="block truncate font-bold">{customer.name}</span><span className="mt-1 block text-xs text-muted-foreground" dir="ltr">{customer.phone || "لا يوجد رقم هاتف"}</span>{!mine && "balance" in customer ? <span className="mt-2 block text-xs text-muted-foreground">رصيد مستحق <Money value={customer.balance ?? 0} tone={customer.balance ? "out" : "in"} className="ms-1 text-sm" /></span> : null}</span>
              <ChevronLeft className="size-5 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
        {customers.length === 0 && (!mine || saved.isSuccess) ? <EmptyState title={mine && !q ? "لم تضف عملاء بعد" : "لا يوجد عملاء مطابقون للبحث"}><button type="button" onClick={() => update({ q: "", status: "all", page: 1 })} className="font-bold text-primary">إعادة ضبط البحث</button></EmptyState> : null}
        {mine && saved.isSuccess && (page > 1 || saved.data.count > 20) ? <div className="mt-3 flex items-center justify-between text-sm"><button type="button" disabled={page <= 1} onClick={() => update({ page: page - 1 })} className="rounded-xl bg-card p-3 disabled:opacity-40">السابق</button><span>صفحة {formatAmount(page)}</span><button type="button" disabled={page * 20 >= saved.data.count} onClick={() => update({ page: page + 1 })} className="rounded-xl bg-card p-3 disabled:opacity-40">التالي</button></div> : null}
        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">إضافة وتعديل بيانات الاتصال · تسجيل التحصيل وكشف الحساب غير مفعّلين</p>
      </BlueBody>
      <BottomSheet open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelectedId(null); }} title={selected?.name ?? "تفاصيل العميل"} description={mine ? "بيانات العميل المحفوظة في حسابك" : "بيانات العميل التجريبية"}>
        {selected ? <div className="space-y-4">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">رقم العميل</dt><dd dir="ltr">{selected.id}</dd></div>
            <div className="flex justify-between gap-3"><dt className="flex items-center gap-1 text-muted-foreground"><Phone className="size-4" />رقم الهاتف</dt><dd dir="ltr">{selected.phone ?? "غير مسجل"}</dd></div>
            {!mine && "balance" in selected ? <div className="flex justify-between gap-3 border-t border-border pt-3"><dt>رصيد مستحق</dt><dd><Money value={selected.balance ?? 0} tone={selected.balance ? "out" : "in"} /></dd></div> : null}
          </dl>
          <p className="rounded-xl bg-muted p-3 text-xs leading-5 text-muted-foreground">كشف الحساب والفواتير المرتبطة والتحصيل غير مفعّلة بعد.</p>
          {mine ? <button type="button" onClick={() => { setForm({ id: selected.id, name: selected.name, phone: selected.phone ?? "" }); setSelectedId(null); }} className="w-full rounded-xl border border-primary py-3 font-bold text-primary">تعديل بيانات العميل</button> : <p className="text-xs text-muted-foreground">الأسماء التجريبية للعرض فقط؛ أضف عملاءك في قسم «عملائي».</p>}
          <button type="button" onClick={() => setSelectedId(null)} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground">إغلاق التفاصيل</button>
        </div> : null}
      </BottomSheet>
      <BottomSheet open={Boolean(form)} onOpenChange={(open) => { if (!open) setForm(null); }} title={form?.id ? "تعديل بيانات العميل" : "إضافة عميل"} description="الاسم ورقم الهاتف محفوظان في حسابك الخاص">
        {form ? <CustomerForm key={form.id ?? "new"} initial={form} onSaved={() => { setForm(null); update({ source: "mine", q: "", page: 1 }); }} /> : null}
      </BottomSheet>
    </Screen>
  );
}