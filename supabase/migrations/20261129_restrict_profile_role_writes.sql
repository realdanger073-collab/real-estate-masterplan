-- Prevent application API users, including admins, from changing profile roles.
-- Role assignment remains a trusted database-operator action.
drop policy if exists "Admins can manage profiles" on public.profiles;

insert into public.schema_migrations(version)
values ('20261129_restrict_profile_role_writes')
on conflict (version) do nothing;
