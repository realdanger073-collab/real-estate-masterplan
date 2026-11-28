-- Quality hardening migration: normalized inquiry email and migration ledger.
-- Safe to re-run. Existing rows are not retroactively rejected by NOT VALID.
create table if not exists public.schema_migrations (
  version text primary key,
  applied_at timestamptz not null default now()
);

alter table public.inquiries
  drop constraint if exists inquiries_email_normalized_check;

alter table public.inquiries
  add constraint inquiries_email_normalized_check
  check (
    email = lower(btrim(email))
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ) not valid;

insert into public.schema_migrations (version)
values ('20261128_quality_constraints')
on conflict (version) do nothing;
