CREATE TABLE public.customer_accounts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL DEFAULT auth.uid(),
 name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 100),
 phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 30),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customer_accounts_owner_created_idx ON public.customer_accounts(owner_id, created_at DESC, id);
GRANT SELECT, INSERT, UPDATE ON public.customer_accounts TO authenticated;
GRANT ALL ON public.customer_accounts TO service_role;
ALTER TABLE public.customer_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY customer_select ON public.customer_accounts FOR SELECT TO authenticated USING (owner_id = (select auth.uid()));
CREATE POLICY customer_insert ON public.customer_accounts FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()));
CREATE POLICY customer_update ON public.customer_accounts FOR UPDATE TO authenticated USING (owner_id = (select auth.uid())) WITH CHECK (owner_id = (select auth.uid()));