begin;

select plan(25);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'inquiries'
      and policyname = 'Visitors can submit inquiries'
      and cmd = 'INSERT' and roles @> array['anon']::name[]
  ),
  'anonymous visitors may submit inquiries'
);

select ok(
  not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'inquiries'
      and cmd in ('SELECT', 'ALL') and roles @> array['anon']::name[]
  ),
  'anonymous visitors cannot read inquiries'
);

select ok(
  not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'inquiries'
      and cmd in ('UPDATE', 'DELETE', 'ALL') and roles @> array['anon']::name[]
  ),
  'anonymous visitors cannot mutate inquiries'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'inquiries'
      and policyname = 'Admins can read inquiries'
      and cmd = 'SELECT' and roles @> array['authenticated']::name[] and qual ilike '%is_admin%'
  ),
  'inquiry reads are restricted by the admin predicate'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'inquiries'
      and policyname = 'Admins can update inquiries'
      and cmd = 'UPDATE' and roles @> array['authenticated']::name[] and qual ilike '%is_admin%'
      and with_check ilike '%is_admin%'
  ),
  'inquiry updates require the admin predicate'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'plots'
      and policyname = 'Public can read published plots'
      and cmd = 'SELECT'
      and qual ilike '%is_published%'
      and qual ilike '%is_demo%'
      and roles @> array['anon']::name[]
  ),
  'public plot reads are limited to published non-demo rows'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'Users can read own profile'
      and cmd = 'SELECT' and qual ilike '%auth.uid%'
  ),
  'authenticated users have a self-profile read policy'
);

select ok(
  not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
      and roles @> array['authenticated']::name[]
  ),
  'profile roles cannot be changed through the application API, even by admins'
);

select ok(
  not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'admin_audit_logs'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
      and roles @> array['anon']::name[]
  ),
  'anonymous visitors cannot mutate audit logs'
);

select ok(
  has_function_privilege('authenticated', 'public.is_admin()', 'EXECUTE'),
  'authenticated role can evaluate the admin predicate used by RLS'
);

select ok(
  not has_function_privilege('anon', 'public.is_admin()', 'EXECUTE'),
  'anonymous role cannot directly execute the admin predicate'
);

select ok(
  not has_function_privilege('authenticated', 'public.log_admin_record_update()', 'EXECUTE'),
  'clients cannot directly execute the audit trigger function'
);

select ok(
  not has_function_privilege('anon', 'public.handle_new_auth_user()', 'EXECUTE'),
  'anonymous role cannot directly execute the auth trigger function'
);

select ok(
  not coalesce(has_function_privilege('anon', to_regprocedure('public.rls_auto_enable()'), 'EXECUTE'), false),
  'anonymous role cannot directly execute the RLS event-trigger helper'
);

select ok(
  not coalesce(has_function_privilege('authenticated', to_regprocedure('public.rls_auto_enable()'), 'EXECUTE'), false),
  'authenticated role cannot directly execute the RLS event-trigger helper'
);

select ok(
  not has_function_privilege('anon', 'public.validate_and_version_plot_geometry()', 'EXECUTE'),
  'anonymous role cannot directly execute the plot geometry trigger function'
);

select ok(
  not has_function_privilege('authenticated', 'public.validate_and_version_plot_geometry()', 'EXECUTE'),
  'authenticated role cannot directly execute the plot geometry trigger function'
);

select ok(
  (select prosecdef from pg_proc where oid = 'public.is_admin()'::regprocedure),
  'admin predicate remains SECURITY DEFINER to evaluate protected profiles'
);

select ok(
  exists (
    select 1 from pg_proc
    where oid = 'public.is_admin()'::regprocedure
      and proconfig @> array['search_path=public']
  ),
  'admin predicate pins its search_path'
);


select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'project_content'
      and policyname = 'Public can read public site profile'
      and cmd = 'SELECT' and qual ilike '%site_profile%'
  ),
  'anonymous project content reads are limited to the public site profile'
);


select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'admin_audit_logs' and indexname = 'admin_audit_logs_actor_id_idx'),
  'admin audit actor foreign key has a supporting index'
);

select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'inquiries' and indexname = 'inquiries_plot_id_idx'),
  'inquiry plot foreign key has a supporting index'
);

select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'plot_geometry_versions' and indexname = 'plot_geometry_versions_changed_by_idx'),
  'geometry version actor foreign key has a supporting index'
);

select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'project_content' and indexname = 'project_content_updated_by_idx'),
  'project content updater foreign key has a supporting index'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.schema_migrations'::regclass)
  and not has_table_privilege('anon', 'public.schema_migrations', 'SELECT,INSERT,UPDATE,DELETE')
  and not has_table_privilege('authenticated', 'public.schema_migrations', 'SELECT,INSERT,UPDATE,DELETE'),
  'Data API roles cannot access the migration ledger'
);

select * from finish();

rollback;
