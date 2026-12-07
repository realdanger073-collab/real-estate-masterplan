-- Applied to isolated Preview only; do not apply to production without release approval.
create table public.marketing_campaigns (
 id uuid primary key default gen_random_uuid(),
 code text not null unique check(code ~ '^[a-f0-9]{16}$'),
 influencer text not null check(char_length(influencer) between 2 and 120),
 platform text not null check(platform in ('snapchat','tiktok','instagram','other')),
 destination text not null check(destination in ('/ar','/en','/doha','/riwa1','/riwa2','/en/projects/doha-hills','/en/riwa1','/en/riwa2')),
 cost_sar numeric(12,2) not null default 0 check(cost_sar>=0),
 scheduled_on date,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.marketing_visits (
 id uuid primary key default gen_random_uuid(),
 campaign_id uuid not null references public.marketing_campaigns(id),
 visitor_key text not null check(visitor_key ~ '^[a-f0-9]{64}$'),
 created_at timestamptz not null default now(),
 whatsapp_at timestamptz,
 phone_at timestamptz,
 unique(campaign_id,visitor_key)
);
alter table public.marketing_campaigns enable row level security;
alter table public.marketing_visits enable row level security;
revoke all on public.marketing_campaigns,public.marketing_visits from public,anon,authenticated;
grant select,insert,update on public.marketing_campaigns to authenticated;
grant select on public.marketing_visits to authenticated;
grant select,insert,update on public.marketing_campaigns,public.marketing_visits to service_role;
create policy "Admins read campaigns" on public.marketing_campaigns for select to authenticated using ((select public.is_admin()));
create policy "Admins create campaigns" on public.marketing_campaigns for insert to authenticated with check ((select public.is_admin()));
create policy "Admins update campaigns" on public.marketing_campaigns for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins read visits" on public.marketing_visits for select to authenticated using ((select public.is_admin()));
alter table public.inquiries add column marketing_visit_id uuid references public.marketing_visits(id);
alter table public.customer_requests add column marketing_visit_id uuid references public.marketing_visits(id);
create index inquiries_marketing_visit_idx on public.inquiries(marketing_visit_id) where marketing_visit_id is not null;
create index customer_requests_marketing_visit_idx on public.customer_requests(marketing_visit_id) where marketing_visit_id is not null;
create function public.guard_marketing_attribution() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
   if new.marketing_visit_id is not null and current_user not in ('service_role','postgres') then raise exception 'Marketing attribution is server-only' using errcode='42501'; end if;
 elsif new.marketing_visit_id is distinct from old.marketing_visit_id and current_user not in ('service_role','postgres') then raise exception 'Marketing attribution is immutable' using errcode='42501';
 end if;
 return new;
end $$;
revoke all on function public.guard_marketing_attribution() from public,anon,authenticated;
create trigger guard_inquiry_marketing_attribution before insert or update on public.inquiries for each row execute function public.guard_marketing_attribution();
create trigger guard_request_marketing_attribution before insert or update on public.customer_requests for each row execute function public.guard_marketing_attribution();
create function public.marketing_campaign_report() returns table(id uuid,code text,influencer text,platform text,destination text,cost_sar numeric,scheduled_on date,active boolean,visitors bigint,whatsapp bigint,phone bigint,inquiries bigint,requests bigint,converted bigint) language sql stable security invoker set search_path='' as $$
 select c.id,c.code,c.influencer,c.platform,c.destination,c.cost_sar,c.scheduled_on,c.active,
 coalesce(v.visitors,0),coalesce(v.whatsapp,0),coalesce(v.phone,0),coalesce(i.n,0),coalesce(r.n,0),coalesce(u.n,0)
 from public.marketing_campaigns c
 left join (select campaign_id,count(*) visitors,count(whatsapp_at) whatsapp,count(phone_at) phone from public.marketing_visits group by campaign_id) v on v.campaign_id=c.id
 left join (select mv.campaign_id,count(*) n from public.inquiries i join public.marketing_visits mv on mv.id=i.marketing_visit_id group by mv.campaign_id) i on i.campaign_id=c.id
 left join (select mv.campaign_id,count(*) n from public.customer_requests r join public.marketing_visits mv on mv.id=r.marketing_visit_id group by mv.campaign_id) r on r.campaign_id=c.id
 left join (select mv.campaign_id,count(*) n from public.marketing_visits mv where exists(select 1 from public.inquiries i where i.marketing_visit_id=mv.id) or exists(select 1 from public.customer_requests r where r.marketing_visit_id=mv.id) group by mv.campaign_id) u on u.campaign_id=c.id
 where (select public.is_admin()) order by c.created_at desc
$$;
revoke all on function public.marketing_campaign_report() from public,anon;
grant execute on function public.marketing_campaign_report() to authenticated;
