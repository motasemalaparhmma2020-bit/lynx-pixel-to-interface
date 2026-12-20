import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Box, ChevronDown, Coins, Search, Store, Users, type LucideIcon } from "lucide-react";
import { useState } from "react";

import {
  BottomSheet, comingSoon, EmptyState, PageHeader, Screen, SERVICE_ICONS, ServiceTile, SheetOptions,
} from "@/components/oyo";
import { BRANCHES } from "@/data/demo";
import { SERVICE_GROUPS, SERVICES, type ServiceGroupId, type ServiceId } from "@/domain/services";
import { cn } from "@/lib/utils";
import { setBranch } from "@/state/actions";
import { useAppState } from "@/state/store";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "كافة الخدمات | OYO Business OS" },
      { name: "description", content: "كل وظائف النظام مرتبة: البيع، المخزون، المالية والإدارة." },
      { property: "og:title", content: "كافة الخدمات | OYO Business OS" },
      { property: "og:description", content: "كل وظائف النظام مرتبة: البيع، المخزون، المالية والإدارة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Services,
});

const GROUP_ICONS: Record<ServiceGroupId, LucideIcon> = {
  selling: Store,
  stock: Box,
  finance: Coins,
  admin: Users,
};

function Services() {
  const navigate = useNavigate();
  const branchId = useAppState((s) => s.branchId);
  const branch = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<ServiceGroupId[]>([]);
  const [branchOpen, setBranchOpen] = useState(false);

  const q = query.trim();
  const groups = SERVICE_GROUPS.map((g) => ({
    ...g,
    services: g.services.filter((id) => !q || SERVICES[id].label.includes(q)),
  })).filter((g) => g.services.length > 0);

  const open = (id: ServiceId) => {
    if (id === "pos") void navigate({ to: "/pos" });
    else if (id === "inventory") void navigate({ to: "/inventory" });
    else if (id === "sales") void navigate({ to: "/sale-invoice" });
    else if (id === "purchases") void navigate({ to: "/purchase-invoice" });
    else if (id === "customers") void navigate({ to: "/customers" });
    else comingSoon(SERVICES[id].label);
  };

  return (
    <Screen
      activeTab="more"
      header={
        <PageHeader
          title="كافة الخدمات"
          subtitle={
            <>
              <div>اختر الوظيفة التي تحتاجها</div>
              <button
                type="button"
                onClick={() => setBranchOpen(true)}
                className="mt-1.5 flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-foreground"
              >
                <Store className="size-4 text-success" />
                {branch?.name}
                <ChevronDown className="size-4" />
              </button>
            </>
          }
        >
          <label className="mt-3 flex h-12 items-center gap-2 rounded-2xl bg-card px-4 shadow-card">
            <Search className="size-5 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن خدمة (مثل: المبيعات، المخزون...)"
              className="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </label>
        </PageHeader>
      }
    >
      {groups.length === 0 ? <EmptyState title="لا توجد خدمة بهذا الاسم" /> : null}
      <div className="space-y-3">
        {groups.map((g) => {
          const Icon = GROUP_ICONS[g.id];
          const isClosed = !q && closed.includes(g.id);
          return (
            <section key={g.id} className="rounded-3xl bg-card/60 p-3 shadow-card">
              <button
                type="button"
                aria-expanded={!isClosed}
                onClick={() =>
                  setClosed((c) => (c.includes(g.id) ? c.filter((x) => x !== g.id) : [...c, g.id]))
                }
                className="flex w-full items-center justify-between px-1"
              >
                <span className="flex items-center gap-2 text-lg font-bold">
                  <Icon className="size-6 text-primary" />
                  {g.label}
                </span>
                <ChevronDown className={cn("size-5 text-primary transition-transform", isClosed && "rotate-90")} />
              </button>
              {isClosed ? null : (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {g.services.map((id) => (
                    <ServiceTile key={id} compact icon={SERVICE_ICONS[id]} label={SERVICES[id].label} onClick={() => open(id)} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <BottomSheet open={branchOpen} onOpenChange={setBranchOpen} title="اختر الفرع">
        <SheetOptions
          options={BRANCHES.map((b) => ({ value: b.id, label: b.name }))}
          value={branchId}
          onSelect={(id) => {
            setBranch(id);
            setBranchOpen(false);
          }}
        />
      </BottomSheet>
    </Screen>
  );
}
