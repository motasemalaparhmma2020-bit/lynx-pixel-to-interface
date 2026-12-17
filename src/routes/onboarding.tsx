import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Banknote, Building2, ChevronDown, MapPin, Store, Tags, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { BigButton, BottomSheet, Logo, Panel, Screen, SheetOptions, Stepper } from "@/components/oyo";
import { BUSINESS_TYPES, CURRENCIES } from "@/data/demo";
import { validateBusiness, type BusinessProfile } from "@/domain/business";
import { saveBusiness } from "@/state/actions";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "إعداد نشاطك التجاري | OYO Business OS" },
      { name: "description", content: "أدخل اسم نشاطك ونوعه والعملة والفرع الأول لتبدأ العمل." },
      { property: "og:title", content: "إعداد نشاطك التجاري | OYO Business OS" },
      { property: "og:description", content: "أدخل اسم نشاطك ونوعه والعملة والفرع الأول لتبدأ العمل." },
    ],
  }),
  component: Onboarding,
});

const STEPS = ["الترحيب", "إعداد النشاط", "الإعدادات الأساسية", "جاهز للاستخدام"];

function Field(props: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{props.label}</span>
      <span className="flex h-12 items-center gap-2 rounded-2xl border border-border bg-card px-3">
        <props.icon className="size-5 shrink-0 text-primary" />
        {props.children}
      </span>
    </label>
  );
}

function Onboarding() {
  const navigate = useNavigate();
  const [form, setForm] = useState<BusinessProfile>({
    name: "أويو بلاست للتجارة العامة",
    type: BUSINESS_TYPES[0] ?? "",
    currency: CURRENCIES[0] ?? "",
    firstBranch: "الفرع الرئيسي - مدينة الشرق",
  });
  const [sheet, setSheet] = useState<"type" | "currency" | null>(null);
  const inputClass = "min-w-0 flex-1 bg-transparent outline-hidden";

  const save = () => {
    const error = validateBusiness(form);
    if (error) {
      toast.error(error);
      return;
    }
    saveBusiness({ ...form, name: form.name.trim(), firstBranch: form.firstBranch.trim() });
    toast.success("حُفظت بيانات النشاط على هذا الجهاز");
    void navigate({ to: "/" });
  };

  return (
    <Screen
      footerMode="flow"
      header={
        <header className="flex items-center justify-between px-4 pb-3 pt-4">
          <div>
            <h1 className="text-2xl font-bold">إعداد نشاطك التجاري</h1>
            <p className="mt-1 text-sm text-muted-foreground">بيانات أساسية تظهر في فواتيرك وتقاريرك</p>
          </div>
          <Logo />
        </header>
      }
      footer={
        <>
          <BigButton onClick={save}>حفظ ومتابعة</BigButton>
          <BigButton variant="outline" onClick={() => void navigate({ to: "/" })}>
            تخطي
          </BigButton>
        </>
      }
    >
      <Panel className="p-3">
        <Stepper steps={STEPS} current={1} />
      </Panel>

      <div className="relative mx-auto my-5 flex h-28 w-48 items-center justify-center" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-20 rounded-3xl bg-primary-soft" />
        <Store className="relative size-20 text-primary" strokeWidth={1.4} />
        <span className="absolute end-1 top-0 flex size-10 items-center justify-center rounded-xl bg-card text-primary shadow-card">
          <Tags className="size-5" />
        </span>
      </div>

      <Panel className="space-y-4 p-4">
        <Field icon={Store} label="اسم النشاط التجاري">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
            maxLength={60}
          />
        </Field>
        <Field icon={Building2} label="نوع النشاط">
          <button type="button" onClick={() => setSheet("type")} className="flex min-w-0 flex-1 items-center justify-between text-start">
            <span className="truncate">{form.type}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </Field>
        <Field icon={Banknote} label="العملة">
          <button type="button" onClick={() => setSheet("currency")} className="flex min-w-0 flex-1 items-center justify-between text-start">
            <span className="truncate">{form.currency}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </Field>
        <Field icon={MapPin} label="الفرع الأول">
          <input
            value={form.firstBranch}
            onChange={(e) => setForm({ ...form, firstBranch: e.target.value })}
            className={inputClass}
            maxLength={60}
          />
        </Field>
      </Panel>

      <BottomSheet open={sheet === "type"} onOpenChange={(o) => setSheet(o ? "type" : null)} title="نوع النشاط">
        <SheetOptions
          options={BUSINESS_TYPES.map((t) => ({ value: t, label: t }))}
          value={form.type}
          onSelect={(type) => {
            setForm({ ...form, type });
            setSheet(null);
          }}
        />
      </BottomSheet>
      <BottomSheet open={sheet === "currency"} onOpenChange={(o) => setSheet(o ? "currency" : null)} title="العملة">
        <SheetOptions
          options={CURRENCIES.map((c) => ({ value: c, label: c }))}
          value={form.currency}
          onSelect={(currency) => {
            setForm({ ...form, currency });
            setSheet(null);
          }}
        />
      </BottomSheet>
    </Screen>
  );
}
