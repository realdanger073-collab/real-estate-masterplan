-- REVIEW ONLY. Do not apply to either remote database without explicit approval.
-- Coordinate application with the server-action changes in this branch.
-- First rehearse in a disposable local database with synthetic records.
begin;

-- RLS does not cover TRUNCATE. Retain existing legitimate row operations.
revoke truncate, trigger, references on
  public.admin_audit_logs, public.inquiries, public.offers,
  public.plot_geometry_versions, public.plots, public.profiles,
  public.project_content, public.services
from public, anon, authenticated;
revoke insert, update, delete on public.admin_audit_logs from public, anon, authenticated;
revoke insert, update, delete on public.profiles from public, anon, authenticated;
revoke select, update, delete on public.inquiries from anon;
-- Server-side validation + rate limit is now mandatory for ALL visitor inquiry inserts.
revoke insert on public.inquiries from public, anon, authenticated;
grant insert on public.inquiries to service_role;
drop policy if exists "Visitors can submit inquiries" on public.inquiries;

-- Obsolete preview RPC exposes unpublished prices. The reviewed app reads
-- published inventory instead. Verify all callers before applying.
do $$
begin
  if to_regprocedure('public.doha_preview_estimates()') is not null then
    revoke execute on function public.doha_preview_estimates() from public, anon, authenticated;
  end if;
end $$;

-- Expand the audit log without duplicating PII or quote/customer payloads.
alter table public.admin_audit_logs
  drop constraint admin_audit_logs_table_name_check,
  drop constraint admin_audit_logs_action_check,
  add constraint admin_audit_logs_table_name_check
    check (table_name in ('plots','inquiries','sales_members','customer_requests','project_content')),
  add constraint admin_audit_logs_action_check
    check (action in ('INSERT','UPDATE','DELETE'));
alter table public.sales_members add column if not exists last_changed_by uuid references auth.users(id) on delete set null;

create or replace function public.audit_private_records()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  row_data jsonb;
  prior jsonb;
  actor uuid;
  rid uuid;
  category text;
  fields jsonb := '{}'::jsonb;
begin
  row_data := case when TG_OP = 'DELETE' then to_jsonb(OLD) else to_jsonb(NEW) end;
  prior := case when TG_OP = 'INSERT' then '{}'::jsonb else to_jsonb(OLD) end;
  actor := auth.uid();
  if TG_TABLE_NAME = 'project_content' then
    if row_data->>'key' !~ '^(crm|resale|sales-quote):[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$' then
      if TG_OP = 'DELETE' then return OLD; else return NEW; end if;
    end if;
    category := split_part(row_data->>'key', ':', 1);
    rid := split_part(row_data->>'key', ':', 2)::uuid;
    if TG_OP <> 'DELETE' then actor := coalesce(actor, nullif(row_data->>'updated_by','')::uuid); end if;
    fields := jsonb_build_object('category', category, 'record_changed', true);
  elsif TG_TABLE_NAME = 'sales_members' then
    rid := (row_data->>'user_id')::uuid;
    if TG_OP = 'INSERT' then actor := coalesce(actor, nullif(row_data->>'created_by','')::uuid);
    elsif TG_OP = 'UPDATE' then actor := coalesce(actor, nullif(row_data->>'last_changed_by','')::uuid); end if;
    fields := jsonb_build_object('active', row_data->'active');
  elsif TG_TABLE_NAME = 'customer_requests' then
    rid := (row_data->>'id')::uuid;
    fields := jsonb_build_object('status', row_data->'status', 'assignment_changed',
      (row_data->>'assigned_to') is distinct from (prior->>'assigned_to'));
  elsif TG_TABLE_NAME = 'inquiries' and TG_OP = 'DELETE' then
    rid := (row_data->>'id')::uuid;
    fields := jsonb_build_object('record_deleted', true);
  else
    raise exception 'Unexpected audit table';
  end if;
  insert into public.admin_audit_logs(actor_id,table_name,record_id,action,changed_fields)
    values(actor,TG_TABLE_NAME,rid,TG_OP,fields);
  if TG_OP = 'DELETE' then return OLD; else return NEW; end if;
end $$;
revoke all on function public.audit_private_records() from public, anon, authenticated;
create trigger audit_private_project_content after insert or update or delete on public.project_content
  for each row execute function public.audit_private_records();
create trigger audit_private_sales_members after insert or update or delete on public.sales_members
  for each row execute function public.audit_private_records();
create trigger audit_private_customer_requests after insert or update or delete on public.customer_requests
  for each row execute function public.audit_private_records();
create trigger audit_inquiry_deletion after delete on public.inquiries
  for each row execute function public.audit_private_records();

commit;
