begin;
create table public.opening_desk_drafts (
 id uuid primary key,
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null default '' check (char_length(name)<=120),
 phone text not null default '' check (char_length(phone)<=40),
 notes text not null default '' check (char_length(notes)<=1000),
 revision integer not null check (revision>0),
 updated_at timestamptz not null default now(),
 submitted_at timestamptz
);
create index opening_desk_owner_idx on public.opening_desk_drafts(owner_id,submitted_at,updated_at);
alter table public.opening_desk_drafts enable row level security;
revoke all on public.opening_desk_drafts from public,anon,authenticated,service_role;
grant select,insert,update on public.opening_desk_drafts to service_role;

create table public.staff_activity_events (
 id bigint generated always as identity primary key,
 actor_id uuid references auth.users(id) on delete set null,
 table_name text not null,
 record_ref text not null,
 action text not null check (action in ('INSERT','UPDATE','DELETE')),
 created_at timestamptz not null default now()
);
create index staff_activity_events_created_idx on public.staff_activity_events(created_at desc,id desc);
alter table public.staff_activity_events enable row level security;
revoke all on public.staff_activity_events from public,anon,authenticated,service_role;
grant select on public.staff_activity_events to authenticated,service_role;
create policy staff_activity_admin_read on public.staff_activity_events for select to authenticated using ((select public.is_admin()));

create function public.opening_staff_allowed(p_owner uuid) returns boolean
language sql stable set search_path='' as $$
 select exists(select 1 from public.sales_members where user_id=p_owner and active)
 or exists(select 1 from public.profiles where id=p_owner and role='admin');
$$;
revoke all on function public.opening_staff_allowed(uuid) from public,anon,authenticated;
grant execute on function public.opening_staff_allowed(uuid) to service_role;

create function public.save_opening_draft(p_owner uuid,p_id uuid,p_name text,p_phone text,p_notes text,p_revision integer)
returns text language plpgsql set search_path='' as $$
declare d public.opening_desk_drafts%rowtype;
begin
 if not public.opening_staff_allowed(p_owner) then raise exception 'Staff access required' using errcode='42501'; end if;
 if p_revision is null or p_revision<1 or p_revision>2147483646 or p_id is null or p_name is null or p_phone is null or p_notes is null or char_length(p_name)>120 or char_length(p_phone)>40 or char_length(p_notes)>1000 then raise exception 'Invalid draft'; end if;
 insert into public.opening_desk_drafts as target(id,owner_id,name,phone,notes,revision)
 values(p_id,p_owner,p_name,p_phone,p_notes,p_revision)
 on conflict(id) do update set name=excluded.name,phone=excluded.phone,notes=excluded.notes,revision=excluded.revision,updated_at=now()
 where target.owner_id=p_owner and target.submitted_at is null and target.revision<excluded.revision
 returning * into d;
 if found then return 'saved'; end if;
 select * into d from public.opening_desk_drafts where id=p_id and owner_id=p_owner;
 if not found then return 'unavailable'; end if;
 if d.submitted_at is not null then return 'submitted'; end if;
 if d.revision=p_revision and d.name=p_name and d.phone=p_phone and d.notes=p_notes then return 'saved'; end if;
 return 'stale';
end $$;
revoke all on function public.save_opening_draft(uuid,uuid,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.save_opening_draft(uuid,uuid,text,text,text,integer) to service_role;

create function public.submit_opening_draft(p_owner uuid,p_id uuid,p_revision integer)
returns text language plpgsql set search_path='' as $$
declare d public.opening_desk_drafts%rowtype; assignee uuid; normalized text;
begin
 if not public.opening_staff_allowed(p_owner) then raise exception 'Staff access required' using errcode='42501'; end if;
 select * into d from public.opening_desk_drafts where id=p_id and owner_id=p_owner for update;
 if not found then return 'unavailable'; end if;
 if d.submitted_at is not null then return 'submitted'; end if;
 if d.revision<>p_revision then return 'stale'; end if;
 normalized:=regexp_replace(translate(d.phone,'٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789'),'[[:space:]().-]','','g');
 if char_length(btrim(d.name))<2 or normalized !~ '^[+]?[0-9]{10,15}$' then return 'invalid'; end if;
 select user_id into assignee from public.sales_members where user_id=p_owner and active;
 perform set_config('awaed.opening_actor',p_owner::text,true);
 insert into public.customer_requests(id,category,project,name,phone,notes,status,assigned_to,submission_kind)
 values(d.id,'interest','doha-hills',btrim(d.name),normalized,btrim(d.notes),'new',assignee,'internal');
 update public.opening_desk_drafts set submitted_at=now(),updated_at=now(),name='',phone='',notes='' where id=d.id;
 return 'submitted';
end $$;
revoke all on function public.submit_opening_draft(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.submit_opening_draft(uuid,uuid,integer) to service_role;

-- Record staff actions without copying names, numbers, notes, prices, or other data.
create function public.log_staff_activity() returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid; snapshot jsonb; ref text;
begin
 if tg_op='DELETE' then snapshot=to_jsonb(old); else snapshot=to_jsonb(new); end if;
 if tg_op='UPDATE' and to_jsonb(old)=to_jsonb(new) then return new; end if;
 actor=auth.uid();
 if actor is null and tg_table_name='customer_requests' and tg_op='INSERT' and snapshot->>'submission_kind'='internal' then
  actor=nullif(current_setting('awaed.opening_actor',true),'')::uuid;
 end if;
 if actor is null and tg_table_name='project_content' and tg_op='INSERT' then
  actor=nullif(snapshot->>'updated_by','')::uuid;
 end if;
 if actor is not null and public.opening_staff_allowed(actor) then
  ref=coalesce(snapshot->>'id',snapshot->>'key',snapshot->>'user_id','record');
  if tg_table_name<>'project_content' or ref like 'crm:%' or ref like 'sales-quote:%' or ref like 'resale:%' or ref like 'project:%' or ref='site_profile' then
   insert into public.staff_activity_events(actor_id,table_name,record_ref,action) values(actor,tg_table_name,left(ref,180),tg_op);
  end if;
 end if;
 if tg_op='DELETE' then return old; end if;
 return new;
end $$;
revoke all on function public.log_staff_activity() from public,anon,authenticated;
create trigger opening_staff_request_activity after insert or update or delete on public.customer_requests for each row execute function public.log_staff_activity();
create trigger opening_staff_inquiry_activity after insert or update or delete on public.inquiries for each row execute function public.log_staff_activity();
create trigger opening_staff_plot_activity after insert or update or delete on public.plots for each row execute function public.log_staff_activity();
create trigger opening_staff_content_activity after insert or update or delete on public.project_content for each row execute function public.log_staff_activity();
create trigger opening_staff_offer_activity after insert or update or delete on public.offers for each row execute function public.log_staff_activity();
create trigger opening_staff_service_activity after insert or update or delete on public.services for each row execute function public.log_staff_activity();
create trigger opening_staff_guest_activity after insert or update or delete on public.guest_invitations for each row execute function public.log_staff_activity();
insert into public.schema_migrations(version) values ('20261214223000_opening_desk') on conflict do nothing;
commit;
