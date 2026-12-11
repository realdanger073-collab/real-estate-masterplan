create table public.rega_license_register (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('commercial_registration','fal','advertisement','platform','ecommerce','hosting','nafath','rega_integration')),
 scope text not null check(char_length(btrim(scope)) between 1 and 150),
 reference text check(reference is null or char_length(reference) between 1 and 120),
 issued_at date, expires_at date,
 evidence_note text check(evidence_note is null or char_length(evidence_note) between 1 and 500),
 document_checked boolean not null default false,
 updated_by uuid not null references auth.users(id),
 created_at timestamptz not null default statement_timestamp(),
 updated_at timestamptz not null default statement_timestamp(),
 check(issued_at is null or expires_at is null or expires_at>=issued_at),
 check(not document_checked or (reference is not null and evidence_note is not null))
);
alter table public.rega_license_register enable row level security;
revoke all on public.rega_license_register from public,anon,authenticated;
grant select,insert(kind,scope,reference,issued_at,expires_at,evidence_note,document_checked,updated_by),update(kind,scope,reference,issued_at,expires_at,evidence_note,document_checked,updated_by) on public.rega_license_register to authenticated;
create policy rega_license_read on public.rega_license_register for select to authenticated using ((select public.is_admin()) and (select auth.jwt()->>'aal')='aal2');
create policy rega_license_insert on public.rega_license_register for insert to authenticated with check ((select public.is_admin()) and (select auth.jwt()->>'aal')='aal2' and updated_by=(select auth.uid()));
create policy rega_license_update on public.rega_license_register for update to authenticated using ((select public.is_admin()) and (select auth.jwt()->>'aal')='aal2') with check ((select public.is_admin()) and (select auth.jwt()->>'aal')='aal2' and updated_by=(select auth.uid()));
create function public.rega_license_touch() returns trigger language plpgsql security invoker set search_path='' as $$ begin new.updated_at=statement_timestamp(); return new; end; $$;
revoke execute on function public.rega_license_touch() from public,anon,authenticated;
create trigger rega_license_touch before update on public.rega_license_register for each row execute function public.rega_license_touch();
create index rega_license_register_expiry_idx on public.rega_license_register(expires_at);
create index rega_license_register_updated_by_idx on public.rega_license_register(updated_by);
create table public.rega_reviewer_access (
 user_id uuid primary key references auth.users(id) on delete cascade,
 expires_at timestamptz not null,
 revoked_at timestamptz,
 created_at timestamptz not null default statement_timestamp(),
 check(expires_at>created_at)
);
alter table public.rega_reviewer_access enable row level security;
revoke all on public.rega_reviewer_access from public,anon,authenticated;
grant select(user_id) on public.rega_reviewer_access to authenticated;
create policy rega_reviewer_self on public.rega_reviewer_access for select to authenticated using (user_id=(select auth.uid()) and revoked_at is null and expires_at>statement_timestamp());
comment on table public.rega_reviewer_access is 'Preview-only reviewer allowlist. Provision only after verifying recipient and testing non-admin restrictions; no customer access.';
