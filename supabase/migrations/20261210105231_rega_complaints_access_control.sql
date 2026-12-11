-- Additive migration candidate. Apply to Preview first; production requires separate approval.
create table public.rega_complaints (
  reference text primary key check (reference ~ '^AWD-[A-F0-9]{20}$'),
  token_hash text not null check (token_hash ~ '^[a-f0-9]{64}$'),
  complainant_name text not null check (char_length(complainant_name) between 2 and 120),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  category text not null check (category in ('service','advertising','privacy','ip','other')),
  description text not null check (char_length(description) between 10 and 3000),
  created_at timestamptz not null default statement_timestamp(),
  due_at timestamptz not null default (statement_timestamp() + interval '7 days'),
  status text not null default 'received' check (status in ('received','reviewing','resolved','closed')),
  history jsonb not null default jsonb_build_array(jsonb_build_object('status','received','at',statement_timestamp()))
);
alter table public.rega_complaints enable row level security;
revoke all on public.rega_complaints from public, anon, authenticated;
grant select(reference,complainant_name,phone,category,description,created_at,due_at,status,history) on public.rega_complaints to authenticated;
grant update(status) on public.rega_complaints to authenticated;
grant select,insert,update on public.rega_complaints to service_role;
create policy rega_admin_read on public.rega_complaints for select to authenticated
using (public.is_admin() and (select auth.jwt()->>'aal')='aal2');
create policy rega_admin_update on public.rega_complaints for update to authenticated
using (public.is_admin() and (select auth.jwt()->>'aal')='aal2')
with check (public.is_admin() and (select auth.jwt()->>'aal')='aal2');
create function public.rega_complaint_transition() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.status = old.status then return old; end if;
 if not ((old.status='received' and new.status='reviewing') or (old.status='reviewing' and new.status='resolved') or (old.status='resolved' and new.status in ('closed','reviewing'))) then
 raise exception 'invalid complaint transition' using errcode='23514';
 end if;
 if auth.uid() is null then raise exception 'actor required' using errcode='42501'; end if;
 new.history:=old.history||jsonb_build_array(jsonb_build_object('status',new.status,'at',statement_timestamp(),'actor',auth.uid()));
 return new;
end;
$$;
revoke execute on function public.rega_complaint_transition() from public,anon,authenticated;
create trigger rega_complaint_transition before update of status on public.rega_complaints for each row execute function public.rega_complaint_transition();
create index rega_complaints_created_idx on public.rega_complaints(created_at desc);
