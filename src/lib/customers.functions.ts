import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { customerFormSchema } from "@/domain/customerForm";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listCustomerAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ q: z.string().max(100), page: z.number().int().min(1).max(100000) }))
  .handler(async ({ data, context }) => {
    const q = data.q.trim().replace(/[%_,().]/g, "");
    const offset = (data.page - 1) * 20;
    let query = context.supabase.from("customer_accounts")
      .select("id,name,phone", { count: "exact" }).eq("owner_id", context.userId)
      .order("created_at", { ascending: false }).order("id");
    if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%`);
    const { data: rows, error, count } = await query.range(offset, offset + 19);
    if (error) throw new Error("تعذر تحميل العملاء. حاول مرة أخرى.");
    return { rows: rows ?? [], count: count ?? 0 };
  });

export const saveCustomerAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(customerFormSchema)
  .handler(async ({ data, context }) => {
    const values = { name: data.name, phone: data.phone };
    const result = data.id
      ? await context.supabase.from("customer_accounts").update(values)
        .eq("id", data.id).eq("owner_id", context.userId).select("id,name,phone").single()
      : await context.supabase.from("customer_accounts").insert({ ...values, owner_id: context.userId })
        .select("id,name,phone").single();
    if (result.error || !result.data) throw new Error("لم يتم حفظ العميل. تحقق من اتصالك وحاول مرة أخرى.");
    return result.data;
  });