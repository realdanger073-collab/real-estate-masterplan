-- Migration bookkeeping is only used by operators, not by Data API clients.
alter table public.schema_migrations enable row level security;
revoke all on table public.schema_migrations from public, anon, authenticated;

insert into public.schema_migrations(version)
values ('20261130115333_restrict_schema_migration_ledger')
on conflict (version) do nothing;
