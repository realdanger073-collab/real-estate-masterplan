-- CMS collections required by the approved real-estate website scope.
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160),
  description text not null check (char_length(description) between 10 and 4000),
  is_published boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160),
  description text not null check (char_length(description) between 10 and 4000),
  image_url text,
  starts_at date,
  ends_at date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint offers_date_range_check check (starts_at is null or ends_at is null or ends_at >= starts_at),
  constraint offers_image_url_check check (image_url is null or image_url ~ '^https://')
);

create index if not exists services_public_order_idx on public.services(sort_order, created_at) where is_published = true;
create index if not exists offers_public_dates_idx on public.offers(starts_at, ends_at, created_at desc) where is_published = true;

alter table public.services enable row level security;
alter table public.offers enable row level security;

drop policy if exists "Public can read published services" on public.services;
create policy "Public can read published services" on public.services for select to anon, authenticated using (is_published = true);
drop policy if exists "Admins can read all services" on public.services;
create policy "Admins can read all services" on public.services for select to authenticated using (public.is_admin());
drop policy if exists "Admins can insert services" on public.services;
create policy "Admins can insert services" on public.services for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can update services" on public.services;
create policy "Admins can update services" on public.services for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins can delete services" on public.services;
create policy "Admins can delete services" on public.services for delete to authenticated using (public.is_admin());

drop policy if exists "Public can read published offers" on public.offers;
create policy "Public can read published offers" on public.offers for select to anon, authenticated using (is_published = true);
drop policy if exists "Admins can read all offers" on public.offers;
create policy "Admins can read all offers" on public.offers for select to authenticated using (public.is_admin());
drop policy if exists "Admins can insert offers" on public.offers;
create policy "Admins can insert offers" on public.offers for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can update offers" on public.offers;
create policy "Admins can update offers" on public.offers for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins can delete offers" on public.offers;
create policy "Admins can delete offers" on public.offers for delete to authenticated using (public.is_admin());

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at before update on public.services for each row execute function public.set_updated_at();
drop trigger if exists offers_set_updated_at on public.offers;
create trigger offers_set_updated_at before update on public.offers for each row execute function public.set_updated_at();
