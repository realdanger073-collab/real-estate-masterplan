-- Validate plot geometry and retain prior versions without changing the public map renderer.
create table if not exists public.schema_migrations (
  version text primary key,
  applied_at timestamptz not null default now()
);

alter table public.plots
  add column if not exists geometry_version integer not null default 1;

create table if not exists public.plot_geometry_versions (
  id bigint generated always as identity primary key,
  plot_id uuid not null references public.plots(id) on delete cascade,
  version integer not null,
  geometry jsonb,
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id) on delete set null,
  unique (plot_id, version)
);

create index if not exists plot_geometry_versions_plot_idx
  on public.plot_geometry_versions(plot_id, version desc);

alter table public.plot_geometry_versions enable row level security;
drop policy if exists "Admins can read plot geometry versions" on public.plot_geometry_versions;
create policy "Admins can read plot geometry versions"
  on public.plot_geometry_versions for select to authenticated
  using (public.is_admin());

create or replace function public.validate_and_version_plot_geometry()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
begin
  if new.geometry is not null and jsonb_typeof(new.geometry) is distinct from 'object' then
    raise exception 'Plot geometry must be a JSON object or null'
      using errcode = '22023';
  end if;

  if tg_op = 'UPDATE' and new.geometry is distinct from old.geometry then
    new.geometry_version := old.geometry_version + 1;
    insert into public.plot_geometry_versions(plot_id, version, geometry, changed_by)
    values (old.id, old.geometry_version, old.geometry, auth.uid())
    on conflict (plot_id, version) do nothing;
  end if;
  return new;
end;
$function$;

drop trigger if exists plots_geometry_validate_insert on public.plots;
create trigger plots_geometry_validate_insert
before insert on public.plots
for each row execute function public.validate_and_version_plot_geometry();

drop trigger if exists plots_geometry_validate_version on public.plots;
create trigger plots_geometry_validate_version
before update of geometry on public.plots
for each row execute function public.validate_and_version_plot_geometry();

insert into public.schema_migrations(version)
values ('20261128_plot_geometry_versions')
on conflict (version) do nothing;
