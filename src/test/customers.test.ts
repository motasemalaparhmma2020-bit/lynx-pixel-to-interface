import { describe, expect, it } from "vitest";
import { CUSTOMERS } from "@/data/demo";
import { customerSummary, filterCustomers } from "@/domain/customers";
import { customerFormSchema } from "@/domain/customerForm";

describe("customer display", () => {
  it("requires a name and validates optional phone before saving contact data", () => {
    expect(customerFormSchema.safeParse({ name: " ", phone: "" }).success).toBe(false);
    expect(customerFormSchema.safeParse({ name: "عميل", phone: "invalid" }).success).toBe(false);
    expect(customerFormSchema.parse({ name: " عميل ", phone: "" })).toEqual({ name: "عميل", phone: "" });
    expect(customerFormSchema.safeParse({ name: "عميل", phone: "+967 777 123 456" }).success).toBe(true);
  });
  it("counts named accounts and their outstanding demo balances without the cash customer", () => {
    expect(customerSummary(CUSTOMERS)).toEqual({ count: 4, owing: 3, receivables: 416300 });
  });
  it("searches names and phone numbers including Arabic digits", () => {
    expect(filterCustomers(CUSTOMERS, " الريان ", "all").map((c) => c.id)).toEqual(["c1"]);
    expect(filterCustomers(CUSTOMERS, "٧٧٠ ٤٤٤", "all").map((c) => c.id)).toEqual(["c2"]);
    expect(filterCustomers(CUSTOMERS, "missing", "all")).toEqual([]);
  });
  it("combines searches with owing and clear account filters", () => {
    expect(filterCustomers(CUSTOMERS, "", "owing").map((c) => c.id)).toEqual(["c1", "c2", "c3"]);
    expect(filterCustomers(CUSTOMERS, "", "clear").map((c) => c.id)).toEqual(["c4"]);
    expect(filterCustomers(CUSTOMERS, "الريان", "clear")).toEqual([]);
  });
});