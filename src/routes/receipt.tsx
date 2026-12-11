import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Banknote, CalendarDays, Check, FileText, Plus, Printer, Share2, Wallet } from "lucide-react";
import { toast } from "sonner";

import { BigButton, BlueBody, BlueHeader, EmptyState, Money, Panel, Screen, SyncPill } from "@/components/oyo";
import { formatDay, formatTime, toLocalString } from "@/domain/dates";
import { formatAmount } from "@/domain/money";
import type { Invoice, PaymentMethod } from "@/domain/types";
import { useAppState } from "@/state/store";

export const Route = createFileRoute("/receipt")({
  head: () => ({
    meta: [
      { title: "فاتورة بيع | OYO Business OS" },
      { name: "description", content: "تفاصيل آخر فاتورة بيع مع الطباعة والمشاركة." },
      { property: "og:title", content: "فاتورة بيع | OYO Business OS" },
      { property: "og:description", content: "تفاصيل آخر فاتورة بيع مع الطباعة والمشاركة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Receipt,
});

const METHOD = {
  cash: { label: "نقدي", icon: Banknote },
  credit: { label: "آجل", icon: CalendarDays },
  wallet: { label: "محفظة", icon: Wallet },
} satisfies Record<PaymentMethod, unknown>;

function invoiceText(inv: Invoice): string {
  return [
    `فاتورة بيع ${inv.number}`,
    ...inv.lines.map((l) => `${l.name} × ${l.qty} = ${formatAmount(l.total)}`),
    `الخصم: ${formatAmount(inv.discount)}`,
    `الصافي: ${formatAmount(inv.net)} ريال`,
  ].join("\n");
}

function Receipt() {
  const navigate = useNavigate();
  const invoice = useAppState((s) => s.lastInvoice);

  if (!invoice) {
    return (
      <Screen activeTab="sales" header={<BlueHeader title="فاتورة بيع" icon={<FileText className="size-7" />} />}>
        <BlueBody>
          <EmptyState title="لا توجد فاتورة محفوظة على هذا الجهاز بعد">
            <Link to="/pos" className="font-bold text-primary">
              ابدأ بيعًا جديدًا
            </Link>
          </EmptyState>
        </BlueBody>
      </Screen>
    );
  }

  const local = toLocalString(invoice.createdAt);
  const method = METHOD[invoice.method];
  const share = async () => {
    const text = invoiceText(invoice);
    try {
      if (navigator.share) await navigator.share({ title: `فاتورة ${invoice.number}`, text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("تم نسخ نص الفاتورة");
      }
    } catch {
      // The user closed the share dialog.
    }
  };

  return (
    <Screen
      activeTab="sales"
      header={<BlueHeader title="فاتورة بيع" icon={<FileText className="size-7" />} back={false} />}
      footer={
        <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-2">
          <BigButton className="text-base" onClick={() => void navigate({ to: "/pos" })}>
            <Plus className="size-5" />
            بيع جديد
          </BigButton>
          <BigButton variant="outline" className="text-base" onClick={() => window.print()}>
            <Printer className="size-5 text-primary" />
            طباعة
          </BigButton>
          <BigButton variant="outline" className="text-base" onClick={() => void share()}>
            <Share2 className="size-5 text-primary" />
            مشاركة
          </BigButton>
        </div>
      }
    >
      <BlueBody>
        <div className="no-print flex flex-col items-center rounded-2xl bg-success-soft px-3 py-3 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-success text-primary-foreground">
            <Check className="size-6" strokeWidth={3} />
          </span>
          <div className="mt-1.5 font-bold text-success">تم حفظ الفاتورة بنجاح (محليًا)</div>
          <div className="text-xs text-foreground">محفوظة على هذا الجهاز فقط، والمزامنة غير مفعّلة بعد</div>
        </div>

        <Panel className="mt-3 border border-border p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-lg font-bold">
              <FileText className="size-6" />
              فاتورة بيع
            </div>
            <div className="text-end text-xs text-muted-foreground">
              <div>
                رقم الفاتورة: <span className="font-bold text-foreground" dir="ltr">{invoice.number}</span>
              </div>
              <div>
                التاريخ: <span dir="ltr">{formatDay(local)}</span> - {formatTime(local)}
              </div>
              <SyncPill status={invoice.sync} className="mt-1" />
            </div>
          </div>

          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="bg-muted text-xs">
                <th className="rounded-s-lg px-2 py-2 text-start font-semibold">#</th>
                <th className="px-1 py-2 text-start font-semibold">الصنف</th>
                <th className="px-1 py-2 font-semibold">الكمية</th>
                <th className="px-1 py-2 font-semibold">السعر</th>
                <th className="rounded-e-lg px-2 py-2 text-end font-semibold">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map((l, i) => (
                <tr key={l.name} className="border-b border-border">
                  <td className="px-2 py-2">{i + 1}</td>
                  <td className="px-1 py-2 font-medium">{l.name}</td>
                  <td className="px-1 py-2 text-center">{l.qty}</td>
                  <td className="px-1 py-2 text-center">{formatAmount(l.price)}</td>
                  <td className="px-2 py-2 text-end font-bold">{formatAmount(l.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex items-center justify-between px-2 py-1.5">
            <span>إجمالي الأصناف</span>
            <Money value={invoice.subtotal} />
          </div>
          <div className="flex items-center justify-between px-2 py-1.5">
            <span>الخصم</span>
            <Money value={-invoice.discount} tone={invoice.discount ? "out" : "default"} />
          </div>
          <div className="flex items-center justify-between rounded-xl bg-primary-soft px-3 py-2.5">
            <span className="text-lg font-bold text-primary-deep">الصافي</span>
            <Money value={invoice.net} tone="deep" className="text-xl" />
          </div>
          {invoice.remaining > 0 ? (
            <div className="flex items-center justify-between px-2 pt-2">
              <span>المتبقي على العميل</span>
              <Money value={invoice.remaining} tone="out" />
            </div>
          ) : null}
          <div className="mt-3 flex items-center gap-2 text-sm font-bold">
            <method.icon className="size-5 text-success" />
            طريقة الدفع: {method.label}
            <span className="font-medium text-muted-foreground">· {invoice.customerName}</span>
          </div>
        </Panel>
      </BlueBody>
    </Screen>
  );
}
