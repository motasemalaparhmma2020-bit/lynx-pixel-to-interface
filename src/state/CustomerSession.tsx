import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

const CustomerSession = createContext<{ userId: string | null; ready: boolean; signOut: () => Promise<void> }>({
  userId: null, ready: false, signOut: async () => {},
});

export function CustomerSessionProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) { setUserId(data.session?.user.id ?? null); setReady(true); }
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setUserId(session?.user.id ?? null);
      setReady(true);
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [queryClient, router]);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error("تعذر تسجيل الخروج. حاول مرة أخرى.");
    setUserId(null);
    await router.navigate({ to: "/customers", replace: true });
  };
  return <CustomerSession.Provider value={{ userId, ready, signOut }}>{children}</CustomerSession.Provider>;
}

export const useCustomerSession = () => useContext(CustomerSession);