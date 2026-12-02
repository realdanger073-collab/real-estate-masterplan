create table public.customer_requests (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('interest', 'partnership')),
  project text check (project in ('doha-hills', 'riwa-1', 'riwa-2')),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (phone ~ '^[+]?[0-9]{8,15}$'),
  email text check (char_length(email) <= 254),
  land_location text check (char_length(land_location) between 2 and 240),
  land_area numeric check (land_area > 0 and land_area <= 1000000000),
  partnership_type text check (partnership_type in ('development', 'marketing', 'both')),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  check (
    (category = 'interest' and project is not null and land_location is null and land_area is null and partnership_type is null)
    or (category = 'partnership' and project is null and land_location is not null and land_area is not null and partnership_type is not null)
  )
);

alter table public.customer_requests enable row level security;
revoke all on public.customer_requests from public, anon, authenticated, service_role;
grant select, update(status) on public.customer_requests to authenticated;
grant insert on public.customer_requests to service_role;
create policy "Administrators read customer requests"
on public.customer_requests for select to authenticated using ((select public.is_admin()));
create policy "Administrators update customer request status"
on public.customer_requests for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create index customer_requests_category_created_idx on public.customer_requests (category, created_at desc);

create policy "Private customer records are restricted to administration"
on public.project_content as restrictive for select to authenticated
using (key not like 'crm:%' and key not like 'resale:%' or (select public.is_admin()));
create policy "Private customer records are hidden from anonymous users"
on public.project_content as restrictive for select to anon
using (key not like 'crm:%' and key not like 'resale:%');
