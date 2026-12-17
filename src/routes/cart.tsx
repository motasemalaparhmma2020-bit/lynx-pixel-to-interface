import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Pencil, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  BigButton, BlueBody, BlueHeader, BottomSheet, EmptyState, Money, Panel, QtyStepper, Screen,
} from "@/components/oyo";
import { getProduct, priceOf } from "@/data/demo";
import { cartTotals } from "@/domain/cart";
import { formatAmount } from "@/domain/money";
import { applyDiscount, changeQty, removeProduct } from "@/state/actions";
import { useAppState } from "@/state/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "سلة المبيعات | OYO Business OS" },
      { name: "description", content: "راجع الأصناف والكميات والخصم قبل متابعة البيع." },
      { property: "og:title", content: "سلة المبيعات | OYO Business OS" },
      { property: "og:description", content: "راجع الأصناف والكميات والخصم قبل متابعة البيع." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Cart,
});

function Cart() {
  const navigate = useNavigate();
  const cart = useAppState((s) => s.cart);
  const totals = cartTotals(cart, priceOf);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountDraft, setDiscountDraft] = useState("");
  const empty = totals.lineCount === 0;

  return (
    <Screen
      activeTab="sales"
      header={<BlueHeader title="سلة المبيعات" icon={<ShoppingCart className="size-7" />} />}
      footer={
        <BigButton disabled={empty} onClick={() => void navigate({ to: "/customer" })}>
          <ArrowLeft className="size-5" />
          متابعة
        </BigButton>
      }
    >
      <BlueBody>
        {empty ? (
          <EmptyState title="السلة فارغة">
            <Link to="/pos" className="font-bold text-primary">
              العودة إلى نقطة البيع
            </Link>
          </EmptyState>
        ) : (
          <>
            <div className="space-y-2">
              {cart.lines.map((line) => {
                const p = getProduct(line.productId);
                if (!p) return null;
                return (
                  <Panel key={p.id} className="flex items-center gap-3 border border-border p-2.5">
                    <img src={p.image} alt={p.name} width={400} height={400} className="size-14 shrink-0 rounded-xl object-contain" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-base font-bold">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.unit}</div>
                      <div className="text-xs">
                        <span dir="ltr">
                          {line.qty} × {formatAmount(p.price)}
                        </span>{" "}
                        ريال
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <QtyStepper value={line.qty} onChange={(q) => changeQty(p.id, q)} />
                      <Money value={p.price * line.qty} />
                    </div>
                    <button type="button" aria-label={`حذف ${p.name}`} onClick={() => removeProduct(p.id)} className="p-1 text-destructive">
                      <Trash2 className="size-5" />
                    </button>
                  </Panel>
                );
              })}
            </div>

            <Panel className="mt-3 border border-border p-3">
              <div className="flex items-center justify-between py-1.5">
                <span>
                  إجمالي الأصناف <span dir="ltr">({totals.lineCount})</span>
                </span>
                <Money value={totals.subtotal} className="text-lg" />
              </div>
              <div className="flex items-center justify-between border-t border-border py-1.5">
                <span>الخصم</span>
                <button
                  type="button"
                  className="flex items-center gap-2"
                  onClick={() => {
                    setDiscountDraft(totals.discount ? String(totals.discount) : "");
                    setDiscountOpen(true);
                  }}
                >
                  <Pencil className="size-4 text-primary" />
                  <Money value={-totals.discount} tone={totals.discount ? "out" : "default"} />
                </button>
              </div>
              <div className="flex items-center justify-between border-t border-border py-1.5">
                <span>المجانيات</span>
                <Money value={cart.freebies} />
              </div>
              <div className="mt-1 flex items-center justify-between rounded-xl bg-primary-soft px-3 py-2.5">
                <span className="text-lg font-bold text-primary-deep">الصافي</span>
                <Money value={totals.net} tone="deep" className="text-xl" />
              </div>
            </Panel>
          </>
        )}
      </BlueBody>

      <BottomSheet open={discountOpen} onOpenChange={setDiscountOpen} title="قيمة الخصم" description="الخصم لا يتجاوز إجمالي الأصناف">
        <input
          inputMode="numeric"
          dir="ltr"
          autoFocus
          value={discountDraft}
          onChange={(e) => setDiscountDraft(e.target.value.replace(/[^0-9]/g, ""))}
          placeholder="0"
          className="h-14 w-full rounded-2xl border border-border bg-background px-4 text-center text-2xl font-bold outline-hidden focus:border-primary"
        />
        <BigButton
          className="mt-3"
          onClick={() => {
            applyDiscount(Math.min(Number(discountDraft) || 0, totals.subtotal));
            setDiscountOpen(false);
          }}
        >
          تطبيق الخصم
        </BigButton>
      </BottomSheet>
    </Screen>
  );
}
