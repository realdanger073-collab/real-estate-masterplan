-- REVIEW ONLY: never apply to remote Supabase without separate explicit authorization.
-- Test with synthetic data in a disposable database before release.
begin;
create table public.marketing_links (
  code text primary key check (code ~ '^[A-Za-z0-9_-]{16}$'),
  label text not null check (char_length(label) between 1 and 120),
  platform text not null check (platform in ('snapchat','tiktok','other')),
  target text not null check (target in ('/ar','/en','/doha','/riwa1','/riwa2','/ar/projects/al-bashayer','/ar/projects/dhahban')),
  active boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create table public.marketing_events (
  id uuid primary key,
  code text not null references public.marketing_links(code) on delete restrict,
  visitor uuid not null,
  kind text not null check (kind in ('visit','whatsapp','call','inquiry','interest','partnership')),
  lead_id uuid,
  customer_digest text,
  project text check (project is null or project in ('doha-hills','riwa-1','riwa-2')),
  created_at timestamptz not null default now(),
  check ((kind in ('inquiry','interest','partnership') and lead_id is not null and customer_digest ~ '^[a-f0-9]{64}$' and customer_digest is not null)
      or (kind in ('visit','whatsapp','call') and lead_id is null and customer_digest is null and project is null)),
  unique(kind, lead_id)
);
create index marketing_events_code_time_idx on public.marketing_events(code,created_at);
create index marketing_events_lead_idx on public.marketing_events(lead_id) where lead_id is not null;
alter table public.marketing_links enable row level security;
alter table public.marketing_events enable row level security;
revoke all on public.marketing_links,public.marketing_events from public,anon,authenticated,service_role;
grant select,insert,update(active) on public.marketing_links to authenticated;
grant select on public.marketing_events to authenticated;
grant select on public.marketing_links to service_role;
grant select,insert on public.marketing_events to service_role;
create policy marketing_admin_links_read on public.marketing_links for select to authenticated using ((select public.is_admin()));
create policy marketing_admin_links_create on public.marketing_links for insert to authenticated with check ((select public.is_admin()) and created_by=(select auth.uid()));
create policy marketing_admin_links_toggle on public.marketing_links for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy marketing_admin_events_read on public.marketing_events for select to authenticated using ((select public.is_admin()));

-- Counts are exact within the selected interval. Unique visitor = consenting browser, not a person.
-- Unique customer = distinct HMAC of normalized phone within each link (not a confirmed sale).
create function public.marketing_stats(p_from timestamptz,p_until timestamptz)
returns table(code text,label text,platform text,target text,active boolean,created_at timestamptz,
  visits bigint,unique_visitors bigint,customers bigint,interests bigint,inquiries bigint,partnerships bigint,whatsapp bigint,calls bigint)
language sql stable security invoker set search_path=''
as $$
select l.code,l.label,l.platform,l.target,l.active,l.created_at,
  count(e.id) filter(where e.kind='visit'),
  count(distinct e.visitor) filter(where e.kind='visit'),
  count(distinct e.customer_digest),
  count(e.id) filter(where e.kind='interest'),
  count(e.id) filter(where e.kind='inquiry'),
  count(e.id) filter(where e.kind='partnership'),
  count(e.id) filter(where e.kind='whatsapp'),
  count(e.id) filter(where e.kind='call')
from public.marketing_links l left join public.marketing_events e on e.code=l.code
  and (p_from is null or e.created_at>=p_from) and (p_until is null or e.created_at<p_until)
where (select public.is_admin())
group by l.code,l.label,l.platform,l.target,l.active,l.created_at
order by l.created_at desc,l.code;
$$;
revoke all on function public.marketing_stats(timestamptz,timestamptz) from public,anon,authenticated,service_role;
grant execute on function public.marketing_stats(timestamptz,timestamptz) to authenticated;
commit;
