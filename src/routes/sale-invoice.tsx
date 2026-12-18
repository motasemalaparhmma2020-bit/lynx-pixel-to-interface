import { createFileRoute } from "@tanstack/react-router";
import { InvoiceEditor } from "@/components/oyo/InvoiceEditor";

export const Route = createFileRoute("/sale-invoice")({
  head: () => ({ meta: [
    { title: "فاتورة بيع | OYO Business OS" },
    { name: "description", content: "تكوين ومعاينة فاتورة بيع تجريبية بهوية أويو." },
    { property: "og:title", content: "فاتورة بيع | OYO Business OS" },
    { property: "og:description", content: "تكوين ومعاينة فاتورة بيع تجريبية بهوية أويو." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SaleInvoice,
});
function SaleInvoice() { return <InvoiceEditor kind="sale" />; }