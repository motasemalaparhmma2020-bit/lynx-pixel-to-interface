export type DraftLine = { id: string; name: string; unit: string; qty: number; price: number };
export type InvoiceDraft = { party: string; method: "cash" | "credit"; discount: number; notes: string; lines: DraftLine[] };
export const emptyInvoiceDraft: InvoiceDraft = { party: "", method: "cash", discount: 0, notes: "", lines: [] };
export type DraftAction =
  | { type: "add"; line: DraftLine }
  | { type: "quantity"; id: string; value: number }
  | { type: "price"; id: string; value: number }
  | { type: "remove"; id: string }
  | { type: "discount"; value: number }
  | { type: "party" | "notes"; value: string }
  | { type: "method"; value: "cash" | "credit" };

const amount = (n: number) => Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
export function invoiceDraftReducer(draft: InvoiceDraft, action: DraftAction): InvoiceDraft {
  switch (action.type) {
    case "add": return { ...draft, lines: draft.lines.some((l) => l.id === action.line.id)
      ? draft.lines.map((l) => l.id === action.line.id ? { ...l, qty: l.qty + 1 } : l)
      : [...draft.lines, { ...action.line, qty: 1, price: amount(action.line.price) }] };
    case "quantity": return { ...draft, lines: draft.lines.map((l) => l.id === action.id ? { ...l, qty: amount(action.value) } : l).filter((l) => l.qty > 0) };
    case "price": return { ...draft, lines: draft.lines.map((l) => l.id === action.id ? { ...l, price: amount(action.value) } : l) };
    case "remove": return { ...draft, lines: draft.lines.filter((l) => l.id !== action.id) };
    case "discount": return { ...draft, discount: amount(action.value) };
    case "party": return { ...draft, party: action.value };
    case "notes": return { ...draft, notes: action.value };
    case "method": return { ...draft, method: action.value };
  }
}

export function invoiceDraftTotals(draft: InvoiceDraft) {
  const subtotal = draft.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
  const discount = Math.min(draft.discount, subtotal);
  return { subtotal, discount, net: subtotal - discount, units: draft.lines.reduce((sum, l) => sum + l.qty, 0) };
}