import { useReducer } from "react";
import { emptyInvoiceDraft, invoiceDraftReducer } from "@/domain/invoiceDraft";

/** Ephemeral preview only: never writes the POS cart, inventory or a ledger. */
export function useInvoiceDraft() {
  const [draft, dispatch] = useReducer(invoiceDraftReducer, emptyInvoiceDraft);
  return { draft, dispatch };
}