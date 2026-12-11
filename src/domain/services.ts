export type ServiceId =
  | "pos" | "sales" | "purchases" | "inventory" | "customers" | "reports"
  | "debts" | "collection" | "cashbox" | "expenses"
  | "returns" | "items" | "stocktake" | "barcode" | "suppliers"
  | "banks" | "journal" | "employees" | "branches" | "backup" | "settings";

export type ServiceGroupId = "selling" | "stock" | "finance" | "admin";

export type Service = { id: ServiceId; label: string; description: string };

export const SERVICES: Record<ServiceId, Service> = {
  pos: { id: "pos", label: "نقطة البيع", description: "إدارة عمليات البيع وإصدار الفواتير" },
  sales: { id: "sales", label: "المبيعات", description: "متابعة وأداء المبيعات" },
  purchases: { id: "purchases", label: "المشتريات", description: "إدارة أوامر الشراء والموردين" },
  inventory: { id: "inventory", label: "المخزون", description: "متابعة الكميات وحركة الأصناف" },
  customers: { id: "customers", label: "العملاء", description: "إدارة بيانات العملاء والتعاملات" },
  reports: { id: "reports", label: "التقارير", description: "تقارير تفصيلية عن أداء النشاط" },
  debts: { id: "debts", label: "الديون", description: "إدارة المديونية للعملاء والموردين" },
  collection: { id: "collection", label: "التحصيل", description: "متابعة وتحصيل المستحقات" },
  cashbox: { id: "cashbox", label: "الصندوق", description: "إدارة حركة النقدية بالصندوق" },
  expenses: { id: "expenses", label: "المصروفات", description: "تسجيل ومتابعة المصروفات التشغيلية" },
  returns: { id: "returns", label: "المرتجعات", description: "مرتجعات البيع والشراء" },
  items: { id: "items", label: "الأصناف", description: "تعريف الأصناف والأسعار" },
  stocktake: { id: "stocktake", label: "الجرد", description: "جرد الكميات ومطابقتها" },
  barcode: { id: "barcode", label: "الباركود", description: "طباعة ومسح الباركود" },
  suppliers: { id: "suppliers", label: "الموردون", description: "إدارة بيانات الموردين" },
  banks: { id: "banks", label: "البنوك والمحافظ", description: "حسابات البنوك والمحافظ الإلكترونية" },
  journal: { id: "journal", label: "القيود", description: "القيود المحاسبية" },
  employees: { id: "employees", label: "الموظفون", description: "الموظفون والصلاحيات" },
  branches: { id: "branches", label: "الفروع", description: "إدارة الفروع" },
  backup: { id: "backup", label: "النسخ الاحتياطي", description: "النسخ الاحتياطي والاستعادة" },
  settings: { id: "settings", label: "الإعدادات", description: "إعدادات النظام" },
};

export const SERVICE_GROUPS: { id: ServiceGroupId; label: string; services: ServiceId[] }[] = [
  { id: "selling", label: "البيع", services: ["pos", "sales", "returns"] },
  {
    id: "stock",
    label: "المخزون",
    services: ["inventory", "items", "stocktake", "barcode", "suppliers", "purchases"],
  },
  {
    id: "finance",
    label: "المالية",
    services: ["debts", "collection", "cashbox", "banks", "expenses", "journal"],
  },
  {
    id: "admin",
    label: "الإدارة",
    services: ["customers", "employees", "branches", "reports", "backup", "settings"],
  },
];

export const MAX_HOME_SERVICES = 6;

export const DEFAULT_HOME_SERVICES: ServiceId[] = [
  "pos", "sales", "purchases", "inventory", "customers", "reports",
];

/** Services offered on the customize screen, in display order. */
export const CUSTOMIZABLE_SERVICES: ServiceId[] = [
  ...DEFAULT_HOME_SERVICES, "debts", "collection", "cashbox", "expenses",
];

/** Turning a service on is refused once the home screen already shows the maximum. */
export function toggleHomeService(
  active: ServiceId[],
  id: ServiceId,
): { active: ServiceId[]; refused: boolean } {
  if (active.includes(id)) return { active: active.filter((s) => s !== id), refused: false };
  if (active.length >= MAX_HOME_SERVICES) return { active, refused: true };
  return { active: [...active, id], refused: false };
}

export function moveHomeService(active: ServiceId[], from: number, to: number): ServiceId[] {
  if (from === to || from < 0 || to < 0 || from >= active.length || to >= active.length) {
    return active;
  }
  const next = [...active];
  const [item] = next.splice(from, 1);
  if (item === undefined) return active;
  next.splice(to, 0, item);
  return next;
}
