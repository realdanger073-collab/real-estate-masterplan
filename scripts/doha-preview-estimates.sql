-- Apply only to kjajmbhuntdouhockaao. Exposes the same two preliminary values
-- already shown in the preview, while the underlying drafts remain under RLS.
do $guard$
begin
  if not exists (
    select from pg_constraint
    where conrelid = 'public.plots'::regclass
      and conname = 'doha_reference_drafts_unpublished' and convalidated
  ) then
    raise exception 'The preview batch must be protected against publication';
  end if;
end
$guard$;

create or replace function public.doha_preview_estimates()
returns table (plot_number text, block_number text, area_m2 numeric, price numeric)
language sql stable security definer set search_path = ''
as $$
  select p.plot_number::text, p.block_number::text, p.area_m2, p.price
  from public.plots p
  where p.project_key = 'doha-hills'
    and not p.is_demo and not p.is_published
    and p.id::text ~ '^da722001-0510-4000-8000-000000000(00[1-9]|0[1-6][0-9]|07[01])$'
    and p.plot_number::text = ltrim(right(p.id::text, 3), '0')
    and p.status = 'not_offered';
$$;

revoke all on function public.doha_preview_estimates() from public;
grant execute on function public.doha_preview_estimates() to anon, authenticated;
