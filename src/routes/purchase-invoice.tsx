import { createFileRoute } from "@tanstack/react-router";
import { InvoiceEditor } from "@/components/oyo/InvoiceEditor";

export const Route = createFileRoute("/purchase-invoice")({
  head: () => ({ meta: [
    { title: "فاتورة شراء | OYO Business OS" },
    { name: "description", content: "تكوين ومعاينة فاتورة شراء تجريبية مع إدخال أسعار الشراء." },
    { property: "og:title", content: "فاتورة شراء | OYO Business OS" },
    { property: "og:description", content: "تكوين ومعاينة فاتورة شراء تجريبية مع إدخال أسعار الشراء." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PurchaseInvoice,
});
function PurchaseInvoice() { return <InvoiceEditor kind="purchase" />; }