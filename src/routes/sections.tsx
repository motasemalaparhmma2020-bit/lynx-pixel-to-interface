import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bot, Boxes, Building2, Calculator, ChartNoAxesColumn, Landmark, LayoutGrid, Package, Settings, ShoppingCart,
  UserRound, UsersRound, type LucideIcon,
} from "lucide-react";

import { BlueBody, BlueHeader, comingSoon, Screen } from "@/components/oyo";

export const Route = createFileRoute("/sections")({
  head: () => ({
    meta: [
      { title: "أقسام النظام | OYO Business OS" },
      { name: "description", content: "الوصول السريع إلى جميع أقسام النظام." },
      { property: "og:title", content: "أقسام النظام | OYO Business OS" },
      { property: "og:description", content: "الوصول السريع إلى جميع أقسام النظام." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Sections,
});

type Section = { icon: LucideIcon; label: string; hint: string; to?: "/dashboard" | "/pos" | "/transactions" | "/inventory" | "/purchase-invoice" | "/customers" };

const SECTIONS: Section[] = [
  { icon: LayoutGrid, label: "لوحة التحكم", hint: "نظرة عامة على أداء اليوم", to: "/dashboard" },
  { icon: Calculator, label: "الكاشير (POS)", hint: "بيع سريع وإصدار الفواتير", to: "/pos" },
  { icon: ChartNoAxesColumn, label: "المبيعات", hint: "الفواتير وآخر العمليات", to: "/transactions" },
  { icon: Package, label: "المنتجات", hint: "الأصناف والأسعار" },
  { icon: Boxes, label: "المخزون", hint: "الكميات والجرد", to: "/inventory" },
  { icon: ShoppingCart, label: "المشتريات", hint: "أوامر الشراء والموردون", to: "/purchase-invoice" },
  { icon: UsersRound, label: "العملاء", hint: "الحسابات والديون", to: "/customers" },
  { icon: Landmark, label: "المحاسبة", hint: "الصناديق والقيود" },
  { icon: Building2, label: "الفروع", hint: "إدارة الفروع" },
  { icon: UserRound, label: "الموظفين", hint: "الموظفون والصلاحيات" },
  { icon: Bot, label: "وكيل AI المحلي", hint: "مساعد ذكي للأعمال" },
  { icon: Settings, label: "الإعدادات", hint: "إعدادات النظام" },
];

function Sections() {
  const navigate = useNavigate();
  return (
    <Screen activeTab="more" header={<BlueHeader title="أقسام النظام" icon={<LayoutGrid className="size-6" />} />}>
      <BlueBody>
        <p className="mb-3 text-sm text-muted-foreground">الوصول السريع إلى جميع أقسام النظام</p>
        <div className="grid grid-cols-2 gap-3">
          {SECTIONS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => (s.to ? void navigate({ to: s.to }) : comingSoon(s.label))}
              className="flex min-w-0 flex-col items-start gap-2 rounded-2xl bg-card p-3.5 text-start shadow-card active:scale-[0.98]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <s.icon className="size-6" strokeWidth={1.8} />
              </span>
              <span className="w-full truncate font-bold">{s.label}</span>
              <span className="w-full truncate text-xs text-muted-foreground">{s.hint}</span>
            </button>
          ))}
        </div>
      </BlueBody>
    </Screen>
  );
}
