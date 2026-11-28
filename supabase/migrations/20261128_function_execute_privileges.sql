-- Restrict SECURITY DEFINER helpers to the roles that need them.
-- is_admin() is evaluated by authenticated-user RLS policies.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- These functions are invoked by database triggers, not directly by clients.
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
revoke all on function public.log_admin_record_update() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

insert into public.schema_migrations(version)
values ('20261128_function_execute_privileges')
on conflict (version) do nothing;
