import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Banknote, CalendarDays, Check, ChevronLeft, CircleCheck, UserRound, Wallet, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  BigButton, BlueBody, BlueHeader, BottomSheet, EmptyState, Money, Panel, Screen, SheetOptions,
} from "@/components/oyo";
import { CUSTOMERS, priceOf } from "@/data/demo";
import { cartTotals } from "@/domain/cart";
import { CASH_CUSTOMER_ID, changeDue, defaultPaid, remainingDue, validatePayment } from "@/domain/payment";
import type { PaymentMethod } from "@/domain/types";
import { cn } from "@/lib/utils";
import { confirmSale } from "@/state/actions";
import { getState, useAppState } from "@/state/store";

export const Route = createFileRoute("/payment")({
  head: () => ({
    meta: [
      { title: "اختيار العميل وطريقة الدفع | OYO Business OS" },
      { name: "description", content: "اختر العميل وطريقة الدفع ثم أكّد البيع." },
      { property: "og:title", content: "اختيار العميل وطريقة الدفع | OYO Business OS" },
      { property: "og:description", content: "اختر العميل وطريقة الدفع ثم أكّد البيع." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Payment,
});

const METHODS: { value: PaymentMethod; label: string; icon: LucideIcon }[] = [
  { value: "cash", label: "نقدي", icon: Banknote },
  { value: "credit", label: "آجل", icon: CalendarDays },
  { value: "wallet", label: "محفظة", icon: Wallet },
];

function Payment() {
  const navigate = useNavigate();
  const cart = useAppState((s) => s.cart);
  const totals = cartTotals(cart, priceOf);
  const [customerId, setCustomerId] = useState(() => getState().saleCustomerId);
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [paidDraft, setPaidDraft] = useState<string | null>(null);
  const [customerOpen, setCustomerOpen] = useState(false);

  const customer = CUSTOMERS.find((c) => c.id === customerId) ?? CUSTOMERS[0];
  const paid = paidDraft === null ? defaultPaid(method, totals.net) : Number(paidDraft) || 0;
  const remaining = remainingDue(totals.net, paid);
  const change = changeDue(totals.net, paid);

  if (totals.lineCount === 0) {
    return (
      <Screen activeTab="sales" header={<BlueHeader title="اختيار العميل وطريقة الدفع" icon={<UserRound className="size-7" />} />}>
        <BlueBody>
          <EmptyState title="لا توجد أصناف في السلة">
            <Link to="/pos" className="font-bold text-primary">
              العودة إلى نقطة البيع
            </Link>
          </EmptyState>
        </BlueBody>
      </Screen>
    );
  }

  const confirm = () => {
    const error = validatePayment({ method, net: totals.net, paid, customerId });
    if (error) {
      toast.error(error);
      return;
    }
    confirmSale({ method, customerName: customer?.name ?? "", paid });
    void navigate({ to: "/receipt" });
  };

  return (
    <Screen
      activeTab="sales"
      header={<BlueHeader title="اختيار العميل وطريقة الدفع" icon={<UserRound className="size-7" />} />}
      footer={
        <BigButton onClick={confirm}>
          <Check className="size-5" />
          تأكيد البيع
        </BigButton>
      }
    >
      <BlueBody>
        <h2 className="mb-1.5 text-base font-bold">العميل</h2>
        <button
          type="button"
          onClick={() => setCustomerOpen(true)}
          className="flex h-13 w-full items-center gap-3 rounded-2xl border border-border bg-card px-3 shadow-card"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <UserRound className="size-5" />
          </span>
          <span className="flex-1 text-start font-bold">{customer?.name}</span>
          <ChevronLeft className="size-5 text-muted-foreground" />
        </button>

        <h2 className="mb-1.5 mt-4 text-base font-bold">طريقة الدفع</h2>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="طريقة الدفع">
          {METHODS.map((m) => {
            const active = method === m.value;
            return (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setMethod(m.value);
                  setPaidDraft(null);
                }}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-2xl border py-3 font-bold shadow-card",
                  active ? "border-primary bg-primary-soft text-primary" : "border-border bg-card",
                )}
              >
                {active ? <CircleCheck className="absolute end-2 top-2 size-4" /> : null}
                <m.icon className="size-7" strokeWidth={1.6} />
                {m.label}
              </button>
            );
          })}
        </div>
        {method === "wallet" ? (
          <p className="mt-2 text-xs text-muted-foreground">
            تُسجَّل طريقة الدفع فقط، ولا يُجرى أي تحويل فعلي من المحفظة في هذا العرض التجريبي.
          </p>
        ) : null}

        <Panel className="mt-4 border border-border p-3">
          <div className="flex items-center justify-between py-1.5">
            <span>إجمالي الفاتورة</span>
            <Money value={totals.subtotal} className="text-lg" />
          </div>
          <div className="flex items-center justify-between border-t border-border py-1.5">
            <span>الخصم</span>
            <Money value={-totals.discount} tone={totals.discount ? "out" : "default"} />
          </div>
          <div className="mt-1 flex items-center justify-between rounded-xl bg-primary-soft px-3 py-2.5">
            <span className="font-bold text-primary-deep">الصافي المطلوب</span>
            <Money value={totals.net} tone="deep" className="text-xl" />
          </div>
        </Panel>

        <div className="mt-4 flex items-center justify-between gap-3">
          <label htmlFor="paid" className="text-base font-bold">
            المبلغ المدفوع
          </label>
          <div className="flex h-12 w-44 items-center gap-2 rounded-2xl border border-success/40 bg-success-soft px-3">
            <Banknote className="size-5 text-success" />
            <input
              id="paid"
              inputMode="numeric"
              dir="ltr"
              value={paidDraft ?? String(paid)}
              onChange={(e) => setPaidDraft(e.target.value.replace(/[^0-9]/g, ""))}
              className="min-w-0 flex-1 bg-transparent text-end text-lg font-bold outline-hidden"
            />
            <span className="text-xs">ريال</span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-bold">{change > 0 ? "الباقي للعميل" : "المتبقي"}</span>
          <Money value={change > 0 ? change : remaining} tone={remaining > 0 ? "out" : "in"} className="text-lg" />
        </div>
      </BlueBody>

      <BottomSheet open={customerOpen} onOpenChange={setCustomerOpen} title="اختر العميل">
        <SheetOptions
          options={CUSTOMERS.map((c) => ({ value: c.id, label: c.name, ...(c.phone ? { hint: c.phone } : {}) }))}
          value={customerId}
          onSelect={(id) => {
            setCustomerId(id);
            setCustomerOpen(false);
          }}
        />
      </BottomSheet>
    </Screen>
  );
}
