-- Ensure the migration ledger exists regardless of application order.
create table if not exists public.schema_migrations (
  version text primary key,
  applied_at timestamptz not null default now()
);

-- Audit administrative changes without copying inquiry PII into the audit log.
create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  table_name text not null check (table_name in ('plots', 'inquiries')),
  record_id uuid not null,
  action text not null check (action in ('UPDATE')),
  changed_fields jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_created_at_idx
  on public.admin_audit_logs(created_at desc);
create index if not exists admin_audit_logs_record_idx
  on public.admin_audit_logs(table_name, record_id, created_at desc);

alter table public.admin_audit_logs enable row level security;
drop policy if exists "Admins can read audit logs" on public.admin_audit_logs;
create policy "Admins can read audit logs"
  on public.admin_audit_logs for select to authenticated
  using (public.is_admin());

create or replace function public.log_admin_record_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
declare
  changes jsonb := '{}'::jsonb;
  field_name text;
begin
  if tg_table_name = 'plots' then
    foreach field_name in array array['plot_number','block_number','area_m2','price','status','is_published'] loop
      if (to_jsonb(new) -> field_name) is distinct from (to_jsonb(old) -> field_name) then
        changes := changes || jsonb_build_object(field_name, jsonb_build_object('old', to_jsonb(old) -> field_name, 'new', to_jsonb(new) -> field_name));
      end if;
    end loop;
  elsif tg_table_name = 'inquiries' then
    if new.status is distinct from old.status then
      changes := jsonb_build_object('status', jsonb_build_object('old', old.status, 'new', new.status));
    end if;
  end if;

  if changes <> '{}'::jsonb then
    insert into public.admin_audit_logs(actor_id, table_name, record_id, action, changed_fields)
    values (auth.uid(), tg_table_name, new.id, 'UPDATE', changes);
  end if;
  return new;
end;
$function$;

drop trigger if exists plots_admin_audit_update on public.plots;
create trigger plots_admin_audit_update
after update on public.plots
for each row execute function public.log_admin_record_update();

drop trigger if exists inquiries_admin_audit_update on public.inquiries;
create trigger inquiries_admin_audit_update
after update on public.inquiries
for each row execute function public.log_admin_record_update();

insert into public.schema_migrations(version)
values ('20261128_admin_audit_logs')
on conflict (version) do nothing;
