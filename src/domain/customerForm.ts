import { z } from "zod";

export const customerFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "أدخل اسم العميل").max(100, "الاسم طويل؛ الحد الأقصى 100 حرف"),
  phone: z.string().trim().max(30, "رقم الهاتف طويل").regex(/^[+\d\s()-]*$/, "أدخل رقم هاتف صحيحاً بالأرقام اللاتينية"),
});

export type CustomerForm = z.infer<typeof customerFormSchema>;