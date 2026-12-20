import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { customerFormSchema, type CustomerForm as FormValues } from "@/domain/customerForm";
import { saveCustomerAccount } from "@/lib/customers.functions";
import { useCustomerSession } from "@/state/CustomerSession";

import { BigButton } from "./Primitives";
import { CustomerSignIn } from "./CustomerSignIn";

export function CustomerForm({ initial, onSaved }: { initial: FormValues; onSaved: () => void }) {
  const { userId } = useCustomerSession();
  const [name, setName] = useState(initial.name);
  const [phone, setPhone] = useState(initial.phone);
  const [validation, setValidation] = useState("");
  const queryClient = useQueryClient();
  const save = useServerFn(saveCustomerAccount);
  const mutation = useMutation({
    mutationFn: (data: FormValues) => save({ data }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["customer-accounts", userId] });
      toast.success(initial.id ? "تم تعديل بيانات العميل" : "تمت إضافة العميل");
      onSaved();
    },
  });
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    const parsed = customerFormSchema.safeParse({ ...initial, name, phone });
    if (!parsed.success) { setValidation(parsed.error.issues[0]?.message ?? "راجع البيانات"); return; }
    setValidation("");
    if (userId) mutation.mutate(parsed.data);
  }}>
    <label className="block text-sm font-semibold">اسم العميل<input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-border bg-background px-3 outline-hidden focus:border-primary" /></label>
    <label className="block text-sm font-semibold">رقم الهاتف (اختياري)<input type="tel" dir="ltr" maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-border bg-background px-3 text-end outline-hidden focus:border-primary" /></label>
    <p className="text-xs leading-5 text-muted-foreground">يحفظ الاسم والهاتف فقط؛ لا ينشئ رصيداً أو قيداً محاسبياً.</p>
    {validation || mutation.error ? <p role="alert" className="text-sm text-destructive">{validation || mutation.error?.message}</p> : null}
    {userId ? <BigButton type="submit" disabled={mutation.isPending}>{mutation.isPending ? "جارٍ الحفظ..." : "حفظ العميل"}</BigButton> : <CustomerSignIn />}
  </form>;
}