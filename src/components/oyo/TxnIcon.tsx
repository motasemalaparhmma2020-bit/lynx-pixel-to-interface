import { ArrowDownToLine, ArrowUpFromLine, Box, ReceiptText, Undo2, type LucideIcon } from "lucide-react";

import type { TxnKind } from "@/domain/types";

export const TXN_ICONS: Record<TxnKind, LucideIcon> = {
  sale: ReceiptText,
  purchase: Box,
  receipt: ArrowDownToLine,
  payment: ArrowUpFromLine,
  return: Undo2,
};
