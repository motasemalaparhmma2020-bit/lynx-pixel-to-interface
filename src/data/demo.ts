// Demo data only. Nothing here comes from a real store, ledger or server.
import brownSugar from "@/assets/products/brown-sugar.webp.asset.json";
import fineSugar from "@/assets/products/fine-sugar.webp.asset.json";
import flour from "@/assets/products/flour.webp.asset.json";
import milk from "@/assets/products/milk.webp.asset.json";
import oil from "@/assets/products/oil.webp.asset.json";
import rice from "@/assets/products/rice.webp.asset.json";
import sugarCubes from "@/assets/products/sugar-cubes.webp.asset.json";
import sugar from "@/assets/products/sugar.webp.asset.json";
import tea from "@/assets/products/tea.webp.asset.json";
import type { Notice } from "@/domain/notifications";
import type { CategoryId, Customer, Product, Txn } from "@/domain/types";

export const STORE_NAME = "بقالة الهدى التجارية";

export const BRANCHES = [
  { id: "main", name: "الفرع الرئيسي" },
  { id: "market", name: "فرع السوق" },
  { id: "north", name: "فرع الشمال" },
];

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "grocery", label: "بقالة" },
  { id: "drinks", label: "مشروبات" },
  { id: "canned", label: "معلبات" },
  { id: "cleaning", label: "منظفات" },
];

export const PRODUCTS: Product[] = [
  { id: "oil", name: "زيت نباتي", unit: "1 لتر", category: "grocery", price: 1000, stock: 35, popularity: 2, image: oil.url },
  { id: "rice", name: "أرز هندي", unit: "5 كجم", category: "grocery", price: 1500, stock: 22, popularity: 3, image: rice.url },
  { id: "sugar", name: "سكر أبيض", unit: "1 كجم", category: "grocery", price: 500, stock: 120, popularity: 1, image: sugar.url },
  { id: "milk", name: "حليب", unit: "1 لتر", category: "drinks", price: 700, stock: 48, popularity: 4, image: milk.url },
  { id: "flour", name: "دقيق", unit: "1 كجم", category: "grocery", price: 450, stock: 64, popularity: 5, image: flour.url },
  { id: "tea", name: "شاي", unit: "200 جم", category: "drinks", price: 800, stock: 30, popularity: 6, image: tea.url },
  { id: "brown-sugar", name: "سكر بني", unit: "1 كجم", category: "grocery", price: 650, stock: 45, popularity: 7, image: brownSugar.url },
  { id: "fine-sugar", name: "سكر ناعم", unit: "1 كجم", category: "grocery", price: 550, stock: 80, popularity: 8, image: fineSugar.url },
  { id: "sugar-cubes", name: "سكر مكعبات", unit: "500 جم", category: "grocery", price: 400, stock: 60, popularity: 9, image: sugarCubes.url },
];

const productById = new Map(PRODUCTS.map((p) => [p.id, p]));
export const getProduct = (id: string) => productById.get(id);
export const priceOf = (id: string) => productById.get(id)?.price ?? 0;

export const CUSTOMERS: Customer[] = [
  { id: "cash", name: "عميل نقدي" },
  { id: "c1", name: "مؤسسة الريان التجارية", phone: "+967 777 123 456", balance: 328500 },
  { id: "c2", name: "سوبرماركت المدينة", phone: "+967 770 444 889", balance: 75000 },
  { id: "c3", name: "بقالة الخير", phone: "+967 733 998 776", balance: 12800 },
  { id: "c4", name: "مؤسسة السهم للتوزيع", phone: "+967 712 555 101", balance: 0 },
];

export const OPENING_BALANCE = 17750;

export const TRANSACTIONS: Txn[] = [
  { id: "t5", kind: "sale", title: "فاتورة بيع #10458", date: "2026-12-10T10:17:00", amount: 1250, party: "الفرع الرئيسي", partyKind: "branch" },
  { id: "t4", kind: "purchase", title: "فاتورة شراء #7782", date: "2026-12-10T09:38:00", amount: -4200, party: "شركة النور للتوريدات", partyKind: "company" },
  { id: "t3", kind: "receipt", title: "سند قبض #CV-309", date: "2026-12-09T17:24:00", amount: 5000, party: "عميل: شركة اليمامة", partyKind: "customer" },
  { id: "t2", kind: "payment", title: "سند صرف #PV-112", date: "2026-12-09T15:11:00", amount: -2750, party: "المورد: مؤسسة العالم المتقدم", partyKind: "supplier" },
  { id: "t1", kind: "return", title: "مرتجع بيع #SR-014", date: "2026-12-08T11:26:00", amount: -600, party: "عميل: مؤسسة نخبة التجزئة", partyKind: "customer" },
];

/** The day the demo data treats as "today". */
export const DEMO_TODAY = "2026-12-10";

export const DASHBOARD = {
  salesToday: 18450,
  cashAvailable: 7250,
  receivables: 9800,
  changeVsYesterday: 12,
  invoicesToday: 36,
  pendingOperations: 4,
};

export const FIRST_INVOICE_SEQ = 10459;

export const DEMO_USER = "أحمد العتيبي";

/** Daily sales for the seven days ending on DEMO_TODAY; the last day equals DASHBOARD.salesToday. */
export const WEEK_SALES = [
  { day: "2026-12-04", total: 9800 },
  { day: "2026-12-05", total: 12400 },
  { day: "2026-12-06", total: 10100 },
  { day: "2026-12-07", total: 13900 },
  { day: "2026-12-08", total: 16200 },
  { day: "2026-12-09", total: 16473 },
  { day: "2026-12-10", total: 18450 },
];

export const FINANCE_TODAY = {
  expenses: 4300,
  expensesChange: 7.2,
  netProfit: 2950,
  netProfitChange: 18.9,
  weekSalesChange: 12,
};

export const STOCK_SUMMARY = { value: 128750, itemCount: 384, availableCount: 300 };

export const NOTICES: Notice[] = [
  { id: "n1", kind: "stock", title: "انخفاض في مخزون المنتجات", body: "هناك (3) منتجات وصلت إلى حد إعادة الطلب.", minutesAgo: 5, read: false },
  { id: "n2", kind: "sales", title: "فاتورة مبيعات جديدة", body: "تم إنشاء فاتورة رقم #10458 بمبلغ 1,250 ريال للعميل: أحمد السالمي.", minutesAgo: 12, read: false },
  { id: "n3", kind: "sync", title: "فشل في المزامنة", body: "تعذّر مزامنة البيانات مع الفرع الرئيسي. سيتم إعادة المحاولة تلقائياً.", minutesAgo: 25, read: false },
  { id: "n4", kind: "backup", title: "اكتملت النسخة الاحتياطية", body: "تم رفع نسخة احتياطية إلى Google Drive بنجاح. حجم النسخة: 24.8 MB.", minutesAgo: 60, read: true },
  { id: "n5", kind: "expiry", title: "تنبيه صلاحية منتج", body: "سينتهي صلاحية (2) منتج خلال 7 أيام.", minutesAgo: 120, read: true },
];

export const BUSINESS_TYPES = ["تجارة تجزئة وجملة", "بقالة", "سوبر ماركت", "بلاستيك وتغليف", "مخبز وحلويات", "عطارة وبهارات"];
export const CURRENCIES = ["الريال اليمني (YER)", "الريال السعودي (SAR)", "الدولار الأمريكي (USD)"];
