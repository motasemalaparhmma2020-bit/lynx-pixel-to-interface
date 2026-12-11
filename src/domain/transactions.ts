import type { Txn, TxnKind, TxnWithBalance } from "./types";

/** Adds the running balance after each operation; returns newest first. */
export function withBalances(txns: Txn[], openingBalance: number): TxnWithBalance[] {
  const ascending = [...txns].sort((a, b) => a.date.localeCompare(b.date));
  let balance = openingBalance;
  const result = ascending.map((t) => {
    balance += t.amount;
    return { ...t, balanceAfter: balance };
  });
  return result.reverse();
}

export type TxnFilter = {
  kind: TxnKind | "all";
  /** Inclusive yyyy-mm-dd bounds; empty string = open. */
  from: string;
  to: string;
  direction: "all" | "in" | "out";
};

export function filterTxns<T extends Txn>(txns: T[], f: TxnFilter): T[] {
  return txns.filter((t) => {
    const day = t.date.slice(0, 10);
    if (f.kind !== "all" && t.kind !== f.kind) return false;
    if (f.from && day < f.from) return false;
    if (f.to && day > f.to) return false;
    if (f.direction === "in" && t.amount < 0) return false;
    if (f.direction === "out" && t.amount > 0) return false;
    return true;
  });
}
