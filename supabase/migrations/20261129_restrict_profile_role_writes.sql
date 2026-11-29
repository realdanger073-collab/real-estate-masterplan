-- Prevent application API users, including admins, from changing profile roles.
-- Role assignment remains a trusted database-operator action.
drop policy if exists "Admins can manage profiles" on public.profiles;

drop policy if exists "Public can read project content" on public.project_content;
drop policy if exists "Public can read public site profile" on public.project_content;
create policy "Public can read public site profile"
on public.project_content for select to anon, authenticated
using (key = 'site_profile');

insert into public.schema_migrations(version)
values ('20261129_restrict_profile_role_writes')
on conflict (version) do nothing;
