// App state lives outside React so screens stay thin and the same store shape
// can back a Lynx port. Saved on this device only (localStorage); no server sync.
import { useSyncExternalStore } from "react";

import { FIRST_INVOICE_SEQ } from "@/data/demo";
import { emptyCart } from "@/domain/cart";
import { DEFAULT_HOME_SERVICES, type ServiceId } from "@/domain/services";
import type { Cart, Invoice } from "@/domain/types";

export type AppState = {
  cart: Cart;
  lastInvoice: Invoice | null;
  invoiceSeq: number;
  homeServices: ServiceId[];
  favorites: string[];
  branchId: string;
};

const STORAGE_KEY = "oyo-demo-v1";

const initialState: AppState = {
  cart: emptyCart,
  lastInvoice: null,
  invoiceSeq: FIRST_INVOICE_SEQ,
  homeServices: DEFAULT_HOME_SERVICES,
  favorites: [],
  branchId: "main",
};

let state = initialState;
const listeners = new Set<() => void>();

export function getState(): AppState {
  return state;
}

export function setState(patch: Partial<AppState>): void {
  state = { ...state, ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable: keep working in memory.
  }
  listeners.forEach((l) => l());
}

/** Call once in the browser after mount. */
export function hydrateStore(): void {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    state = { ...initialState, ...(JSON.parse(raw) as Partial<AppState>) };
    listeners.forEach((l) => l());
  } catch {
    // Corrupt or unavailable storage: start fresh.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Select a slice that is stored as-is (no derived objects) so references stay stable. */
export function useAppState<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(initialState),
  );
}
