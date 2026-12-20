import { CASH_CUSTOMER_ID } from "./payment";
import type { Customer } from "./types";

export type CustomerStatus = "all" | "owing" | "clear";

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[٠-٩۰-۹]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit >= "۰" ? 1776 : 1632)),
  );
}

export function customerAccounts(customers: readonly Customer[]) {
  return customers.filter((customer) => customer.id !== CASH_CUSTOMER_ID);
}

export function customerSummary(customers: readonly Customer[]) {
  const accounts = customerAccounts(customers);
  return {
    count: accounts.length,
    owing: accounts.filter((customer) => (customer.balance ?? 0) > 0).length,
    receivables: accounts.reduce((total, customer) => total + Math.max(0, customer.balance ?? 0), 0),
  };
}

export function filterCustomers(customers: readonly Customer[], query: string, status: CustomerStatus) {
  const q = normalize(query);
  const digits = q.replace(/\D/g, "");
  return customerAccounts(customers).filter((customer) => {
    const matches = !q || normalize(customer.name).includes(q)
      || (digits.length > 0 && (customer.phone ?? "").replace(/\D/g, "").includes(digits));
    const owing = (customer.balance ?? 0) > 0;
    return matches && (status === "all" || (status === "owing" ? owing : !owing));
  });
}