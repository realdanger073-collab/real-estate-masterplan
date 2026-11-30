-- Run in the intended isolated environment after review. Existing plots belong to Doha Hills.
alter table public.plots
  add column project_key text not null default 'doha-hills'
    check (char_length(project_key) <= 64 and project_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

alter table public.plots drop constraint plots_block_number_plot_number_key;
alter table public.plots add constraint plots_project_block_plot_key unique (project_key, block_number, plot_number);
alter table public.plots drop constraint plots_status_check;
alter table public.plots add constraint plots_status_check check (status in ('available','reserved','sold','not_offered'));

-- Apply every validated geometry or none. Existing plot triggers write the history.
create function public.apply_approved_plan(p_project text, p_snapshot jsonb, p_rows jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  changed integer;
  snapshot jsonb;
begin
  if not public.is_admin() then raise exception 'Admin permission required'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) not between 1 and 450 then
    raise exception 'Invalid plan batch';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_project, 0));
  perform id from public.plots where project_key = p_project and not is_demo order by id for update;
  select coalesce(jsonb_object_agg(id::text, jsonb_build_object(
    'version', geometry_version, 'block', block_number, 'number', plot_number
  )), '{}'::jsonb) into snapshot
    from public.plots where project_key = p_project and not is_demo;
  if snapshot is distinct from p_snapshot then raise exception 'Plan changed after validation'; end if;

  with changes as (
    select * from jsonb_to_recordset(p_rows) as r(id uuid, geometry jsonb)
  )
  update public.plots as p set geometry = c.geometry
    from changes as c
    where p.id = c.id and p.project_key = p_project and not p.is_demo
      and c.geometry ->> 'type' = 'Feature'
      and c.geometry -> 'properties' -> 'verified_wgs84' = 'true'::jsonb
      and c.geometry -> 'geometry' ->> 'type' in ('Polygon', 'MultiPolygon');
  get diagnostics changed = row_count;
  if changed <> jsonb_array_length(p_rows) then raise exception 'Plan batch does not match project records'; end if;
  return changed;
end;
$$;
revoke all on function public.apply_approved_plan(text,jsonb,jsonb) from public, anon;
grant execute on function public.apply_approved_plan(text,jsonb,jsonb) to authenticated;

insert into public.schema_migrations(version) values ('20261130134422_project_key_and_plan_import')
on conflict (version) do nothing;
