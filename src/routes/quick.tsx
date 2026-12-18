import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftRight, Banknote, Box, Calculator, ClipboardCheck, Clock, HandCoins, HardDrive, Printer,
  ReceiptText, Store, Undo2, UserPlus, type LucideIcon,
} from "lucide-react";

import { ActionTile, comingSoon, PageHeader, Screen, SectionTitle } from "@/components/oyo";
import { DASHBOARD } from "@/data/demo";

export const Route = createFileRoute("/quick")({
  head: () => ({
    meta: [
      { title: "العمليات السريعة | OYO Business OS" },
      { name: "description", content: "ابدأ عملية جديدة خلال ثوانٍ: بيع سريع، فاتورة، قبض دين وغيرها." },
      { property: "og:title", content: "العمليات السريعة | OYO Business OS" },
      { property: "og:description", content: "ابدأ عملية جديدة خلال ثوانٍ: بيع سريع، فاتورة، قبض دين وغيرها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Quick,
});

type Action = { id: string; label: string; icon: LucideIcon };

const ACTIONS: Action[] = [
  { id: "quick-sale", label: "بيع سريع", icon: Calculator },
  { id: "sale-invoice", label: "فاتورة بيع", icon: ReceiptText },
  { id: "sale-return", label: "مرتجع بيع", icon: Undo2 },
  { id: "purchase-invoice", label: "فاتورة شراء", icon: Box },
  { id: "collect-debt", label: "قبض دين", icon: HandCoins },
  { id: "cash-out", label: "صرف نقدي", icon: Banknote },
  { id: "stock-transfer", label: "تحويل مخزني", icon: ArrowLeftRight },
  { id: "quick-count", label: "جرد سريع", icon: ClipboardCheck },
  { id: "add-customer", label: "إضافة عميل", icon: UserPlus },
  { id: "print-invoice", label: "طباعة فاتورة", icon: Printer },
];

const RECENT = ["quick-sale", "collect-debt", "purchase-invoice"];

function Quick() {
  const navigate = useNavigate();
  const run = (a: Action) => {
    if (a.id === "quick-sale") void navigate({ to: "/pos" });
    else if (a.id === "sale-invoice") void navigate({ to: "/sale-invoice" });
    else if (a.id === "purchase-invoice") void navigate({ to: "/purchase-invoice" });
    else if (a.id === "print-invoice") void navigate({ to: "/receipt" });
    else comingSoon(a.label);
  };
  const stat = "flex flex-1 flex-col items-center gap-0.5 px-2 text-center";

  return (
    <Screen activeTab="home" header={<PageHeader title="العمليات السريعة" subtitle="ابدأ عملية جديدة خلال ثوانٍ" />}>
      <section className="bg-gradient-primary flex divide-x divide-x-reverse divide-primary-foreground/30 rounded-3xl py-4 text-primary-foreground shadow-fab">
        <div className={stat}>
          <Store className="size-5" />
          <span className="text-sm opacity-90">فواتير اليوم</span>
          <span className="text-2xl font-bold" dir="ltr">{DASHBOARD.invoicesToday}</span>
        </div>
        <div className={stat}>
          <Clock className="size-5" />
          <span className="text-sm opacity-90">عمليات معلقة</span>
          <span className="text-2xl font-bold" dir="ltr">{DASHBOARD.pendingOperations}</span>
        </div>
        <div className={stat}>
          <HardDrive className="size-5" />
          <span className="text-sm opacity-90">المزامنة</span>
          <span className="text-sm font-bold">غير مفعّلة بعد</span>
        </div>
      </section>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {ACTIONS.map((a) => (
          <ActionTile key={a.id} icon={a.icon} label={a.label} onClick={() => run(a)} />
        ))}
      </div>

      <SectionTitle>آخر اختصاراتك</SectionTitle>
      <div className="grid grid-cols-3 gap-2">
        {ACTIONS.filter((a) => RECENT.includes(a.id)).map((a) => (
          <ActionTile key={a.id} small icon={a.icon} label={a.label} onClick={() => run(a)} />
        ))}
      </div>
    </Screen>
  );
}
