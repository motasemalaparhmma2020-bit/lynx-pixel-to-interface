import { Check, CloudCheck, CloudUpload, HardDrive, Send, type LucideIcon } from "lucide-react";

import type { SyncStatus } from "@/domain/types";
import { cn } from "@/lib/utils";

export const SYNC_META: Record<SyncStatus, { label: string; hint: string; icon: LucideIcon; className: string }> = {
  local: { label: "محلي", hint: "محفوظة على هذا الجهاز فقط", icon: HardDrive, className: "bg-muted text-foreground" },
  pending: { label: "معلّق", hint: "في طابور الانتظار حتى يعود الاتصال", icon: CloudUpload, className: "bg-warning-soft text-foreground" },
  sent: { label: "مُرسل", hint: "أُرسلت وتنتظر التأكيد", icon: Send, className: "bg-primary-soft text-primary-deep" },
  confirmed: { label: "مؤكّد", hint: "تم تأكيدها من الخادم", icon: Check, className: "bg-success-soft text-success" },
};

export function SyncPill(props: { status: SyncStatus; className?: string }) {
  const meta = SYNC_META[props.status];
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", meta.className, props.className)}>
      <Icon className="size-3.5" />
      {meta.label}
    </span>
  );
}

/** Explains the four states. Sync itself is not built yet. */
export function SyncLegend() {
  return (
    <div className="space-y-3">
      {(Object.keys(SYNC_META) as SyncStatus[]).map((s) => (
        <div key={s} className="flex items-center gap-3">
          <SyncPill status={s} className="w-20 justify-center" />
          <span className="text-sm text-muted-foreground">{SYNC_META[s].hint}</span>
        </div>
      ))}
      <p className="flex items-start gap-2 rounded-xl bg-warning-soft p-3 text-sm">
        <CloudCheck className="mt-0.5 size-4 shrink-0" />
        عرض تجريبي: العمليات تُحفظ على هذا الجهاز فقط، والمزامنة مع الخادم غير مفعّلة بعد.
      </p>
    </div>
  );
}
