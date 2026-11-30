-- Reuse project_content for the catalog. Financial and licensing drafts use separate keys.
insert into public.project_content (key, value)
values ('project:doha-hills', '{"name_ar":"الدوحة هيلز","name_en":"Doha Hills","location_ar":"شمال جدة","location_en":"North Jeddah","published":true}'::jsonb)
on conflict (key) do nothing;

create policy "Public can read published project catalog"
on public.project_content for select to anon, authenticated
using (key like 'project:%' and value -> 'published' = 'true'::jsonb);

-- Restrictive policy applies in addition to the existing public is_published / is_demo policy.
create policy "Public plots require a published project"
on public.plots as restrictive for select to authenticated
using (
  (select public.is_admin())
  or exists (
    select 1 from public.project_content as project
    where project.key = 'project:' || plots.project_key
      and project.value -> 'published' = 'true'::jsonb
  )
);

-- Anonymous users do not have EXECUTE permission on is_admin().
create policy "Anonymous plots require a published project"
on public.plots as restrictive for select to anon
using (
  exists (
    select 1 from public.project_content as project
    where project.key = 'project:' || plots.project_key
      and project.value -> 'published' = 'true'::jsonb
  )
);

-- Direct dashboard updates cannot clear or reduce an existing price.
-- Owner-authorized discounts require a separate, reviewed workflow.
create function public.prevent_unapproved_discount()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if current_user = 'authenticated' and old.price is not null
     and (new.price is null or new.price < old.price) then
    raise exception 'Price reduction requires owner approval' using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke execute on function public.prevent_unapproved_discount() from public;
create trigger plots_prevent_unapproved_discount
before update of price on public.plots
for each row execute function public.prevent_unapproved_discount();

-- Store pricing proposals and license revisions as append-only admin records.
create policy "Protect project register history from updates"
on public.project_content as restrictive for update to authenticated
using (key not like 'pricing-draft:%' and key not like 'project-license:%')
with check (key not like 'pricing-draft:%' and key not like 'project-license:%');

create policy "Protect project register history from deletion"
on public.project_content as restrictive for delete to authenticated
using (key not like 'pricing-draft:%' and key not like 'project-license:%');
