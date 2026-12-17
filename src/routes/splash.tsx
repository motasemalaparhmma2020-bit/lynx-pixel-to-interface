import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bot, Boxes, Building2, Calculator, ChartNoAxesColumn, FileChartColumn, Landmark, ShieldCheck, Store, WifiOff, Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Screen } from "@/components/oyo";
import { getState } from "@/state/store";

export const Route = createFileRoute("/splash")({
  head: () => ({
    meta: [
      { title: "منظومة أويو للأعمال | OYO Business OS" },
      { name: "description", content: "نظام تجاري ومحاسبي متكامل متعدد القطاعات." },
      { property: "og:title", content: "منظومة أويو للأعمال | OYO Business OS" },
      { property: "og:description", content: "نظام تجاري ومحاسبي متكامل متعدد القطاعات." },
    ],
  }),
  component: Splash,
});

const MODULES = [
  { icon: Calculator, label: "نقاط البيع" },
  { icon: Boxes, label: "المخزون" },
  { icon: Landmark, label: "المحاسبة" },
  { icon: FileChartColumn, label: "التقارير" },
  { icon: Bot, label: "وكيل AI" },
];

const TRAITS = [
  { icon: Zap, label: "سريع" },
  { icon: ShieldCheck, label: "آمن" },
  { icon: WifiOff, label: "يعمل بدون إنترنت" },
  { icon: Building2, label: "متعدد الفروع" },
];

function Splash() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setProgress((p) => Math.min(100, p + 4)), 100);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    void navigate({ to: getState().business ? "/" : "/onboarding", replace: true });
  }, [progress, navigate]);

  return (
    <Screen header={null}>
      <div className="flex min-h-dvh flex-col items-center py-10 text-center">
        <div dir="ltr" className="leading-none">
          <div className="text-6xl font-bold tracking-tight text-primary">OYO</div>
          <div className="mt-1 text-lg font-medium">Business OS</div>
        </div>
        <h1 className="mt-5 text-2xl font-bold">منظومة أويو للأعمال</h1>
        <p className="mt-1 text-sm text-muted-foreground">نظام تجاري ومحاسبي متكامل متعدد القطاعات</p>

        <ul className="mt-6 grid w-full grid-cols-5 gap-2">
          {MODULES.map((m) => (
            <li key={m.label} className="flex flex-col items-center gap-1.5">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-card text-primary shadow-card">
                <m.icon className="size-6" strokeWidth={1.8} />
              </span>
              <span className="text-[11px] font-semibold">{m.label}</span>
            </li>
          ))}
        </ul>

        <div className="relative my-8 flex size-44 items-center justify-center" aria-hidden="true">
          <div className="absolute inset-0 rounded-full bg-primary-soft" />
          <div className="absolute inset-5 rounded-full bg-card shadow-card" />
          <Store className="relative size-20 text-primary" strokeWidth={1.4} />
          <span className="bg-gradient-primary absolute -end-2 top-4 flex size-12 items-center justify-center rounded-2xl text-primary-foreground shadow-fab">
            <ChartNoAxesColumn className="size-6" />
          </span>
          <span className="absolute -start-2 bottom-5 flex size-12 items-center justify-center rounded-2xl bg-card text-success shadow-card">
            <ShieldCheck className="size-6" />
          </span>
        </div>

        <div className="mt-auto w-full">
          <p className="text-sm font-semibold" role="status">
            جاري تجهيز النظام...
          </p>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-primary-soft"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            dir="ltr"
          >
            <div className="h-full rounded-full bg-primary transition-[width] duration-100" style={{ width: `${progress}%` }} />
          </div>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {TRAITS.map((t) => (
              <li key={t.label} className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-semibold shadow-card">
                <t.icon className="size-4 text-primary" />
                {t.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Screen>
  );
}
