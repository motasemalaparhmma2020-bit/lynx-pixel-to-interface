import {
  Banknote, Barcode, Boxes, Building2, Calculator, ChartNoAxesColumn, ClipboardCheck,
  DatabaseBackup, FileChartColumn, HandCoins, Landmark, NotebookPen, Package, ReceiptText,
  Settings, ShoppingCart, Truck, Undo2, UserRound, UsersRound, Vault, Wallet,
  type LucideIcon,
} from "lucide-react";

import type { ServiceId } from "@/domain/services";

export const SERVICE_ICONS: Record<ServiceId, LucideIcon> = {
  pos: Calculator,
  sales: ChartNoAxesColumn,
  purchases: ShoppingCart,
  inventory: Boxes,
  customers: UsersRound,
  reports: FileChartColumn,
  debts: ReceiptText,
  collection: HandCoins,
  cashbox: Vault,
  expenses: Wallet,
  returns: Undo2,
  items: Package,
  stocktake: ClipboardCheck,
  barcode: Barcode,
  suppliers: Truck,
  banks: Landmark,
  journal: NotebookPen,
  employees: UserRound,
  branches: Building2,
  backup: DatabaseBackup,
  settings: Settings,
};

export const CASH_ICON = Banknote;
