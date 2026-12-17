import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Banknote, Percent, Search, UserPlus, UserRound, UsersRound } from "lucide-react";
import { useState } from "react";

import { BigButton, BlueBody, BlueHeader, comingSoon, EmptyState, Money, Panel, Screen, SectionTitle } from "@/components/oyo";
import { CUSTOMERS, priceOf } from "@/data/demo";
import { cartTotals } from "@/domain/cart";
import { discountAmount, type DiscountMode } from "@/domain/discount";
import { CASH_CUSTOMER_ID } from "@/domain/payment";
import { cn } from "@/lib/utils";
import { applyDiscount, setSaleCustomer } from "@/state/actions";
import { useAppState } from "@/state/store";

export const Route = createFileRoute("/customer")({
  head: () => ({
    meta: [
      { title: "العميل والخصم | OYO Business OS" },
      { name: "description", content: "اختر عميل الفاتورة وحدّد الخصم بنسبة أو بمبلغ ثابت." },
      { property: "og:title", content: "العميل والخصم | OYO Business OS" },
      { property: "og:description", content: "اختر عميل الفاتورة وحدّد الخصم بنسبة أو بمبلغ ثابت." },
    ],
  }),
  component: CustomerStep,
});

const ACCOUNTS = CUSTOMERS.filter((c) => c.id !== CASH_CUSTOMER_ID);

function CustomerStep() {
  const navigate = useNavigate();
  const cart = useAppState((s) => s.cart);
  const savedCustomer = useAppState((s) => s.saleCustomerId);
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [edit, setEdit] = useState<{ mode: DiscountMode; value: string } | null>(null);

  const totals = cartTotals(cart, priceOf);
  const empty = totals.lineCount === 0;
  const customerId = picked ?? savedCustomer;
  const discount =
    edit ?? { mode: (totals.discount > 0 ? "fixed" : "percent") as DiscountMode, value: totals.discount > 0 ? String(totals.discount) : "" };
  const amount = discountAmount(totals.subtotal, discount.mode, Number(discount.value));

  const q = query.trim();
  const digits = q.replace(/\D/g, "");
  const matches = ACCOUNTS.filter(
    (c) => !q || c.name.includes(q) || (digits !== "" && (c.phone ?? "").replace(/\D/g, "").includes(digits)),
  );

  const proceed = () => {
    setSaleCustomer(customerId);
    applyDiscount(amount);
    void navigate({ to: "/payment" });
  };

  const row = (id: string, name: string, detail: React.ReactNode, end?: React.ReactNode) => {
    const active = id === customerId;
    return (
      <button
        key={id}
        type="button"
        aria-pressed={active}
        onClick={() => setPicked(id)}
        className="flex w-full items-center gap-3 py-3 text-start"
      >
        <span
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
            active ? "border-primary" : "border-border",
          )}
        >
          {active ? <span className="size-2.5 rounded-full bg-primary" /> : null}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{name}</span>
          <span className="block text-xs text-muted-foreground">{detail}</span>
        </span>
        {end}
      </button>
    );
  };

  return (
    <Screen
      activeTab="sales"
      header={<BlueHeader title="العميل والخصم" icon={<UserRound className="size-6" />} />}
      footer={
        <>
          {empty ? (
            <p className="text-center text-sm text-muted-foreground">
              السلة فارغة،{" "}
              <Link to="/pos" className="font-bold text-primary">
                أضف أصنافاً أولاً
              </Link>
            </p>
          ) : null}
          <BigButton disabled={empty} onClick={proceed}>
            متابعة للدفع
          </BigButton>
        </>
      }
    >
      <BlueBody>
        <div className="flex items-center gap-2">
          <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-2xl bg-card px-3 shadow-card">
            <Search className="size-5 shrink-0 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن عميل بالاسم أو الرقم..."
              className="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </label>
          <button
            type="button"
            onClick={() => comingSoon("إضافة عميل")}
            className="flex h-12 shrink-0 items-center gap-1.5 rounded-2xl bg-primary px-3 text-sm font-bold text-primary-foreground"
          >
            <UserPlus className="size-5" />
            إضافة عميل
          </button>
        </div>

        <SectionTitle>
          <span className="flex items-center gap-2">
            <UsersRound className="size-5 text-primary" />
            قائمة العملاء
            <span className="text-sm font-medium text-muted-foreground">
              (<span dir="ltr">{matches.length}</span>)
            </span>
          </span>
        </SectionTitle>
        <Panel className="divide-y divide-border px-4">
          {matches.map((c) =>
            row(
              c.id,
              c.name,
              <span dir="ltr">{c.phone}</span>,
              <span className="shrink-0 text-end">
                <span className="block text-[11px] text-muted-foreground">رصيد مستحق</span>
                <Money value={c.balance ?? 0} tone={c.balance ? "out" : "default"} className="text-sm" />
              </span>,
            ),
          )}
          {matches.length === 0 ? <EmptyState title="لا يوجد عميل بهذا الاسم أو الرقم" /> : null}
          {row(CASH_CUSTOMER_ID, "عميل نقدي", "بدون حساب", <Banknote className="size-6 shrink-0 text-success" />)}
        </Panel>

        <SectionTitle>الخصم</SectionTitle>
        <Panel className="p-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1">
            {(["percent", "fixed"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={discount.mode === mode}
                onClick={() => setEdit({ mode, value: "" })}
                className={cn(
                  "rounded-xl py-2 text-sm font-bold",
                  discount.mode === mode ? "bg-card text-primary shadow-card" : "text-muted-foreground",
                )}
              >
                {mode === "percent" ? "نسبة مئوية" : "مبلغ ثابت"}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-border px-3">
              {discount.mode === "percent" ? (
                <Percent className="size-5 shrink-0 text-primary" />
              ) : (
                <Banknote className="size-5 shrink-0 text-primary" />
              )}
              <input
                aria-label="قيمة الخصم"
                inputMode="decimal"
                dir="ltr"
                value={discount.value}
                onChange={(e) => setEdit({ mode: discount.mode, value: e.target.value.replace(/[^\d.]/g, "").slice(0, 9) })}
                placeholder="0"
                className="min-w-0 flex-1 bg-transparent text-end text-lg font-bold outline-hidden"
              />
            </label>
            <div className="shrink-0 text-end">
              <div className="text-[11px] text-muted-foreground">قيمة الخصم</div>
              <Money value={amount} tone="out" />
            </div>
          </div>
        </Panel>

        <Panel className="mt-3 space-y-2 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">إجمالي الفاتورة</span>
            <Money value={totals.subtotal} />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">الخصم</span>
            <Money value={-amount} tone="out" />
          </div>
          <div className="flex items-center justify-between border-t border-border pt-2">
            <span className="font-bold">الإجمالي بعد الخصم</span>
            <Money value={totals.subtotal - amount} tone="deep" className="text-xl" />
          </div>
        </Panel>
      </BlueBody>
    </Screen>
  );
}
