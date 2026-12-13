-- Remove non-row-scoped privileges from browser-facing roles; normal admin row access remains unchanged.
revoke truncate, references, trigger on public.inquiries from public, anon, authenticated;
-- Additive sales workspace access. Preview/local testing only until release approval.
-- Active sales read incoming inquiries and follow up only their assigned customer requests.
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