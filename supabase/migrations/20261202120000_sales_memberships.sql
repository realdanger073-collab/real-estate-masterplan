create table if not exists public.sales_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  email text not null unique check (email = lower(email) and char_length(email) between 1 and 254),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create index if not exists sales_members_created_by_idx on public.sales_members (created_by);
alter table public.sales_members enable row level security;
revoke all on public.sales_members from anon, authenticated;
grant select on public.sales_members to authenticated;
grant select, insert, update on public.sales_members to service_role;

drop policy if exists sales_members_self on public.sales_members;
create policy sales_members_self
on public.sales_members for select to authenticated
using (user_id = (select auth.uid()));

create policy "Anonymous users cannot read sales quotes"
on public.project_content as restrictive for select to anon
using (key not like 'sales-quote:%');

create policy "Only quote owners and administrators can read sales quotes"
on public.project_content as restrictive for select to authenticated
using (
  key not like 'sales-quote:%' or (select public.is_admin()) or (
    updated_by = (select auth.uid()) and
    exists (select 1 from public.sales_members where user_id = (select auth.uid()) and active)
  )
);

drop policy if exists sales_quote_own_read on public.project_content;
create policy sales_quote_own_read
on public.project_content for select to authenticated
using (
  key like 'sales-quote:%' and updated_by = (select auth.uid()) and
  exists (select 1 from public.sales_members where user_id = (select auth.uid()) and active)
);

drop policy if exists sales_quote_immutable_update on public.project_content;
create policy sales_quote_immutable_update
on public.project_content as restrictive for update to authenticated
using (key not like 'sales-quote:%')
with check (key not like 'sales-quote:%');

drop policy if exists sales_quote_immutable_delete on public.project_content;
create policy sales_quote_immutable_delete
on public.project_content as restrictive for delete to authenticated
using (key not like 'sales-quote:%');
