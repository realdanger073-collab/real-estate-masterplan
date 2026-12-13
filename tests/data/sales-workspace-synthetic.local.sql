BEGIN;
CREATE TABLE public.sales_members(user_id uuid PRIMARY KEY,active boolean NOT NULL);
ALTER TABLE public.sales_members ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.sales_members TO authenticated;
CREATE POLICY sales_members_self ON public.sales_members FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE TABLE public.inquiries(id int PRIMARY KEY,status text);
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
GRANT SELECT,UPDATE(status) ON public.inquiries TO authenticated;
CREATE TABLE public.customer_requests(id int PRIMARY KEY,assigned_to uuid,status text,internal_notes text);
ALTER TABLE public.customer_requests ENABLE ROW LEVEL SECURITY;
GRANT SELECT,UPDATE(status,assigned_to,internal_notes) ON public.customer_requests TO authenticated;
INSERT INTO public.sales_members VALUES('10000000-0000-4000-8000-000000000001',true),('10000000-0000-4000-8000-000000000002',true),('10000000-0000-4000-8000-000000000003',false);
INSERT INTO public.inquiries VALUES(1,'new'),(2,'new');
INSERT INTO public.customer_requests VALUES(1,'10000000-0000-4000-8000-000000000001','new',''),(2,'10000000-0000-4000-8000-000000000002','new',''),(3,null,'new',''),(4,'10000000-0000-4000-8000-000000000003','new','');
-- Additive sales workspace access. Preview/local testing only until release approval.
-- Active sales read incoming inquiries and follow up only their assigned customer requests.
revoke truncate, references, trigger on public.inquiries from public, anon, authenticated;
create policy sales_workspace_inquiries_read
on public.inquiries for select to authenticated
using (exists (select 1 from public.sales_members m where m.user_id=(select auth.uid()) and m.active));

create policy sales_workspace_assigned_requests_read
on public.customer_requests for select to authenticated
using (assigned_to=(select auth.uid()) and exists (select 1 from public.sales_members m where m.user_id=(select auth.uid()) and m.active));

create policy sales_workspace_assigned_requests_update
on public.customer_requests for update to authenticated
using (assigned_to=(select auth.uid()) and exists (select 1 from public.sales_members m where m.user_id=(select auth.uid()) and m.active))
with check (assigned_to=(select auth.uid()) and exists (select 1 from public.sales_members m where m.user_id=(select auth.uid()) and m.active));

SET LOCAL ROLE authenticated;
DO $$DECLARE changed int; BEGIN
 PERFORM set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
 PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
 IF auth.uid() IS DISTINCT FROM '10000000-0000-4000-8000-000000000001'::uuid THEN RAISE EXCEPTION 'synthetic auth claim mismatch'; END IF; IF (SELECT count(*) FROM public.sales_members)<>1 THEN RAISE EXCEPTION 'membership read mismatch'; END IF; IF (SELECT count(*) FROM public.inquiries)<>2 THEN RAISE EXCEPTION 'inquiry read failed'; END IF;
 UPDATE public.inquiries SET status='closed'; GET DIAGNOSTICS changed=ROW_COUNT; IF changed<>0 THEN RAISE EXCEPTION 'inquiry write allowed'; END IF;
 IF (SELECT array_agg(id) FROM public.customer_requests)<>ARRAY[1] THEN RAISE EXCEPTION 'assigned scope failed'; END IF;
 UPDATE public.customer_requests SET status='contacted' WHERE id=1; GET DIAGNOSTICS changed=ROW_COUNT; IF changed<>1 THEN RAISE EXCEPTION 'assigned update denied'; END IF;
 UPDATE public.customer_requests SET status='closed' WHERE id=2; GET DIAGNOSTICS changed=ROW_COUNT; IF changed<>0 THEN RAISE EXCEPTION 'other request update allowed'; END IF;
 BEGIN UPDATE public.customer_requests SET assigned_to='10000000-0000-4000-8000-000000000002' WHERE id=1; RAISE EXCEPTION 'reassignment allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
 PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
 IF EXISTS(SELECT 1 FROM public.inquiries) OR EXISTS(SELECT 1 FROM public.customer_requests) THEN RAISE EXCEPTION 'inactive access allowed'; END IF;
 PERFORM set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
 PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true);
 IF EXISTS(SELECT 1 FROM public.inquiries) OR EXISTS(SELECT 1 FROM public.customer_requests) THEN RAISE EXCEPTION 'unregistered access allowed'; END IF;
END$$;
RESET ROLE;
ROLLBACK;
SELECT 'SALES_WORKSPACE_RLS_QA_OK';