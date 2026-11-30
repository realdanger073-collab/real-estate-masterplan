-- Security and foreign-key index hardening.
-- Apply manually to the intended Supabase project after review.
-- This migration does not change application data.

-- These SECURITY DEFINER functions are trigger-only. PostgreSQL invokes
-- trigger/event-trigger functions through their registered triggers; API
-- roles do not need direct EXECUTE privileges.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;
revoke all on function public.validate_and_version_plot_geometry() from public, anon, authenticated;

-- Cover foreign-key columns used for joins and parent-row maintenance.
create index if not exists admin_audit_logs_actor_id_idx
  on public.admin_audit_logs (actor_id);
create index if not exists inquiries_plot_id_idx
  on public.inquiries (plot_id);
create index if not exists plot_geometry_versions_changed_by_idx
  on public.plot_geometry_versions (changed_by);
create index if not exists project_content_updated_by_idx
  on public.project_content (updated_by);

-- Reconcile the custom ledger only when the live policy catalog confirms
-- that the profile-role restriction migration's intended state is present.
insert into public.schema_migrations (version)
select '20261129_restrict_profile_role_writes'
where exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'profiles'
    and policyname = 'Users can read own profile' and cmd = 'SELECT'
)
and not exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'profiles'
    and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
    and roles @> array['authenticated']::name[]
)
and exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'project_content'
    and policyname = 'Public can read public site profile' and cmd = 'SELECT'
)
on conflict (version) do nothing;

insert into public.schema_migrations (version)
values ('20261130_security_and_fk_index_hardening')
on conflict (version) do nothing;
