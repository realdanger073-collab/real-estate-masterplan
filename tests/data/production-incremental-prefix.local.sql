BEGIN;
-- Synthetic isolated rehearsal, using production catalog column types and permissions.
DO $stub$BEGIN
 IF to_regprocedure('auth.jwt()') IS NULL THEN
  EXECUTE $f$CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$ $f$;
 END IF;
END$stub$;
GRANT EXECUTE ON FUNCTION auth.jwt() TO postgres,authenticated;
SET LOCAL ROLE postgres;
CREATE TABLE public.sales_members(user_id uuid PRIMARY KEY,name text NOT NULL,email text NOT NULL UNIQUE,active boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now(),created_by uuid);
CREATE TABLE public.plots(id uuid PRIMARY KEY,is_published boolean,is_demo boolean);
CREATE TABLE public.marketing_visits(id uuid PRIMARY KEY);
CREATE TABLE public.customer_requests(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),category text NOT NULL CHECK(category in ('interest','partnership')),project text CHECK(project in ('doha-hills','riwa-1','riwa-2')),name text NOT NULL CHECK(char_length(name) between 2 and 120),phone text NOT NULL CHECK(phone ~ '^[+]?[0-9]{8,15}$'),email text CHECK(char_length(email)<=254),land_location text,land_area numeric,partnership_type text,notes text NOT NULL DEFAULT '' CHECK(char_length(notes)<=1000),status text NOT NULL DEFAULT 'new' CHECK(status in ('new','contacted','closed')),created_at timestamptz NOT NULL DEFAULT now(),plot_id uuid REFERENCES public.plots(id) ON DELETE SET NULL,assigned_to uuid REFERENCES public.sales_members(user_id) ON DELETE SET NULL,followup_on date,internal_notes text NOT NULL DEFAULT '' CHECK(char_length(internal_notes)<=2000),read_at timestamptz,marketing_visit_id uuid REFERENCES public.marketing_visits(id),
 CHECK((category='interest' AND project IS NOT NULL AND land_location IS NULL AND land_area IS NULL AND partnership_type IS NULL) OR (category='partnership' AND project IS NULL AND land_location IS NOT NULL AND land_area IS NOT NULL AND partnership_type IS NOT NULL)),CHECK(category='interest' OR plot_id IS NULL),CHECK(land_area>0 AND land_area<=1000000000),CHECK(char_length(land_location) between 2 and 240),CHECK(partnership_type in ('development','marketing','both')));
CREATE TABLE public.inquiries(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),plot_id uuid REFERENCES public.plots(id) ON DELETE SET NULL,name text NOT NULL CHECK(char_length(name) between 2 and 120),email text CHECK(char_length(email)<=254),phone text CHECK(phone IS NULL OR char_length(phone)<=40),message text NOT NULL CHECK(char_length(message) between 5 and 5000),status text NOT NULL DEFAULT 'new' CHECK(status in ('new','contacted','closed')),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),marketing_visit_id uuid REFERENCES public.marketing_visits(id));
CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE AS $$SELECT auth.uid()='10000000-0000-4000-8000-000000000009'::uuid$$;
ALTER TABLE public.customer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.customer_requests,public.inquiries,public.sales_members FROM public,anon,authenticated,service_role;
GRANT SELECT,UPDATE(status,assigned_to,followup_on,internal_notes,read_at) ON public.customer_requests TO authenticated;
GRANT INSERT ON public.customer_requests TO service_role;
GRANT ALL ON public.inquiries TO anon,authenticated,service_role;
GRANT SELECT ON public.sales_members TO authenticated;
CREATE POLICY "Administrators read customer requests" ON public.customer_requests FOR SELECT TO authenticated USING((SELECT public.is_admin()));
CREATE POLICY "Administrators update customer request status" ON public.customer_requests FOR UPDATE TO authenticated USING((SELECT public.is_admin())) WITH CHECK((SELECT public.is_admin()));
CREATE POLICY "Admins can read inquiries" ON public.inquiries FOR SELECT TO authenticated USING(public.is_admin());
CREATE POLICY "Admins can update inquiries" ON public.inquiries FOR UPDATE TO authenticated USING(public.is_admin());
CREATE POLICY "Admins can delete inquiries" ON public.inquiries FOR DELETE TO authenticated USING(public.is_admin());
CREATE POLICY "Visitors can submit inquiries" ON public.inquiries FOR INSERT TO anon,authenticated WITH CHECK(char_length(name) between 2 and 120 AND phone IS NOT NULL AND char_length(phone)<=40 AND regexp_replace(phone,'[().[:space:]-]','','g') ~ '^[+]?[0-9]{8,15}$' AND char_length(message) between 5 and 5000 AND status='new' AND plot_id IS NULL);
CREATE POLICY "Administrators can list sales staff" ON public.sales_members FOR SELECT TO authenticated USING((SELECT public.is_admin()));
CREATE POLICY sales_members_self ON public.sales_members FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
INSERT INTO public.sales_members(user_id,name,email,active) VALUES ('10000000-0000-4000-8000-000000000001','TEST A','a@invalid.example',true),('10000000-0000-4000-8000-000000000002','TEST B','b@invalid.example',true),('10000000-0000-4000-8000-000000000003','TEST disabled','c@invalid.example',false);
INSERT INTO public.customer_requests(id,category,project,name,phone,assigned_to,created_at) VALUES
 ('20000000-0000-4000-8000-000000000001','interest','doha-hills','TEST historical','0500000011','10000000-0000-4000-8000-000000000001',now()-interval '25 hours'),
 ('20000000-0000-4000-8000-000000000002','interest','doha-hills','TEST other','0500000012','10000000-0000-4000-8000-000000000002',now()-interval '25 hours'),
 ('20000000-0000-4000-8000-000000000003','interest','doha-hills','TEST inactive','0500000013','10000000-0000-4000-8000-000000000003',now()-interval '25 hours');
INSERT INTO public.inquiries(name,phone,message) VALUES('TEST inquiry','0500000014','TEST message');
