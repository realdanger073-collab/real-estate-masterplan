-- Real Estate Masterplan: initial Supabase schema
-- Run in Supabase SQL Editor. Public users can read published plots and submit inquiries.
-- Only authenticated users with profiles.role = 'admin' can manage business data.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'viewer' check (role in ('viewer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'viewer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

create table if not exists public.plots (
  id uuid primary key default gen_random_uuid(),
  plot_number text not null,
  block_number text not null,
  area_m2 numeric(12,2) not null check (area_m2 > 0),
  price numeric(14,2) check (price is null or price >= 0),
  currency text not null default 'SAR',
  status text not null default 'available' check (status in ('available', 'reserved', 'sold')),
  geometry jsonb,
  is_demo boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (block_number, plot_number)
);

create index if not exists plots_status_idx on public.plots(status);
create index if not exists plots_block_plot_idx on public.plots(block_number, plot_number);
create index if not exists plots_published_idx on public.plots(is_published) where is_published = true;

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid references public.plots(id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 40),
  message text not null check (char_length(message) between 5 and 5000),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inquiries_created_at_idx on public.inquiries(created_at desc);
create index if not exists inquiries_status_idx on public.inquiries(status);

create table if not exists public.project_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.plots enable row level security;
alter table public.inquiries enable row level security;
alter table public.project_content enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = auth.uid());

drop policy if exists "Admins can manage profiles" on public.profiles;
create policy "Admins can manage profiles"
on public.profiles for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read published plots" on public.plots;
create policy "Public can read published plots"
on public.plots for select to anon, authenticated
using (is_published = true and is_demo = false);

drop policy if exists "Admins can read all plots" on public.plots;
create policy "Admins can read all plots"
on public.plots for select to authenticated
using (public.is_admin());

drop policy if exists "Admins can insert plots" on public.plots;
create policy "Admins can insert plots"
on public.plots for insert to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update plots" on public.plots;
create policy "Admins can update plots"
on public.plots for update to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete plots" on public.plots;
create policy "Admins can delete plots"
on public.plots for delete to authenticated
using (public.is_admin());

drop policy if exists "Visitors can submit inquiries" on public.inquiries;
create policy "Visitors can submit inquiries"
on public.inquiries for insert to anon, authenticated
with check (
  char_length(name) between 2 and 120
  and char_length(email) between 3 and 254
  and char_length(message) between 5 and 5000
  and status = 'new'
  and (
    plot_id is null or exists (
      select 1 from public.plots
      where plots.id = inquiries.plot_id
        and plots.is_published = true
        and plots.is_demo = false
    )
  )
);

drop policy if exists "Admins can read inquiries" on public.inquiries;
create policy "Admins can read inquiries"
on public.inquiries for select to authenticated
using (public.is_admin());

drop policy if exists "Admins can update inquiries" on public.inquiries;
create policy "Admins can update inquiries"
on public.inquiries for update to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete inquiries" on public.inquiries;
create policy "Admins can delete inquiries"
on public.inquiries for delete to authenticated
using (public.is_admin());

drop policy if exists "Public can read project content" on public.project_content;
create policy "Public can read project content"
on public.project_content for select to anon, authenticated
using (true);

drop policy if exists "Admins can manage project content" on public.project_content;
create policy "Admins can manage project content"
on public.project_content for all to authenticated
using (public.is_admin()) with check (public.is_admin());


-- Keep updated_at accurate for all editable records.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists plots_set_updated_at on public.plots;
create trigger plots_set_updated_at
before update on public.plots
for each row execute function public.set_updated_at();

drop trigger if exists inquiries_set_updated_at on public.inquiries;
create trigger inquiries_set_updated_at
before update on public.inquiries
for each row execute function public.set_updated_at();

drop trigger if exists project_content_set_updated_at on public.project_content;
create trigger project_content_set_updated_at
before update on public.project_content
for each row execute function public.set_updated_at();

-- Storage: public read for published project media; writes restricted to admins.
insert into storage.buckets (id, name, public)
values ('project-media', 'project-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view project media" on storage.objects;
create policy "Public can view project media"
on storage.objects for select to anon, authenticated
using (bucket_id = 'project-media');

drop policy if exists "Admins can upload project media" on storage.objects;
create policy "Admins can upload project media"
on storage.objects for insert to authenticated
with check (bucket_id = 'project-media' and public.is_admin());

drop policy if exists "Admins can update project media" on storage.objects;
create policy "Admins can update project media"
on storage.objects for update to authenticated
using (bucket_id = 'project-media' and public.is_admin())
with check (bucket_id = 'project-media' and public.is_admin());

drop policy if exists "Admins can delete project media" on storage.objects;
create policy "Admins can delete project media"
on storage.objects for delete to authenticated
using (bucket_id = 'project-media' and public.is_admin());

-- IMPORTANT: create the first admin manually after signing up in Supabase Auth:
-- update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
