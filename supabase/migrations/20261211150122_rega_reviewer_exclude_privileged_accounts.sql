-- Applied to isolated Preview only. Production requires separate approval.
alter policy rega_reviewer_self on public.rega_reviewer_access using (user_id=(select auth.uid()) and revoked_at is null and expires_at>statement_timestamp() and not (select public.is_admin()) and not exists(select 1 from public.sales_members m where m.user_id=(select auth.uid()) and m.active));
