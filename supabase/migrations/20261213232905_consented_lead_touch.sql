-- Additive, opt-in CRM attribution. Do not apply to production without review.
alter table public.customer_requests
 add column source text check (source in ('tiktok','snapchat','google','instagram','facebook','bing','youtube','newsletter','direct')),
 add column source_confidence text check (source_confidence in ('high','medium','low')),
 add column medium text check (medium is null or medium in ('paid_social','influencer','organic_social','cpc','organic','referral','email','social')),
 add column campaign text check (campaign is null or char_length(campaign)<=80),
 add column content text check (content is null or char_length(content)<=80),
 add column utm_term text check (utm_term is null or char_length(utm_term)<=80),
 add column click_id text check (click_id is null or (char_length(click_id) between 3 and 160 and click_id ~ '^[A-Za-z0-9_-]+$' and click_id !~ '^[0-9]+$')),
 add column first_touch jsonb check (first_touch is null or (jsonb_typeof(first_touch)='object' and octet_length(first_touch::text)<=2048 and not (first_touch ? 'click_id'))),
 add column last_touch jsonb check (last_touch is null or (jsonb_typeof(last_touch)='object' and octet_length(last_touch::text)<=2048 and not (last_touch ? 'click_id'))),
 add column referrer text check (referrer is null or char_length(referrer)<=200),
 add column landing_url text check (landing_url is null or (char_length(landing_url)<=250 and landing_url !~ '[?#]')),
 add column ua_family text check (ua_family in ('tiktok','snapchat','other')),
 add column event_id uuid generated always as (id) stored,
 add constraint customer_requests_resolved_attribution_complete check ((source is null and source_confidence is null and click_id is null and first_touch is null and last_touch is null) or (source is not null and source_confidence is not null and first_touch is not null and last_touch is not null));
-- Keep existing row-level access. Do not expose raw click IDs to browsers or sales staff.
revoke select on public.customer_requests from authenticated;
grant select (id,category,project,name,phone,email,land_location,land_area,partnership_type,notes,status,created_at,plot_id,assigned_to,followup_on,internal_notes,read_at,marketing_visit_id,utm_source,utm_medium,utm_campaign,utm_content,source,source_confidence,medium,campaign,content,utm_term,first_touch,last_touch,referrer,landing_url,ua_family,event_id) on public.customer_requests to authenticated;
comment on column public.customer_requests.source is 'Consented and inferred acquisition label; not verified platform attribution. NULL means unspecified, not direct.';
comment on column public.customer_requests.click_id is 'Restricted pseudonymous identifier for approved conversion matching; not exported to sales or analytics.';
comment on column public.customer_requests.event_id is 'Stable lead event identity equal to the existing submission UUID; historical rows must never be replayed.';

-- Lead quality: historical rows remain NULL, new rows are classified without deleting any request.
alter table public.customer_requests
 add column duplicate_within_24h boolean,
 add column submission_kind text check(submission_kind in ('public','internal','test'));
alter table public.customer_requests alter column submission_kind set default 'public';
grant select(duplicate_within_24h,submission_kind) on public.customer_requests to authenticated;

create function public.awaed_normalized_lead_phone(raw text) returns text
language sql immutable strict set search_path='' as $$
 select case
 when n ~ '^05[0-9]{8}$' then '+966'||substr(n,2)
 when n ~ '^9665[0-9]{8}$' then '+'||n
 when n ~ '^00[1-9][0-9]{7,14}$' then '+'||substr(n,3)
 when n ~ '^\+[1-9][0-9]{7,14}$' then n
 else null end
 from (select regexp_replace(translate(raw,'٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789'),'[[:space:]()-]','','g') as n) s;
$$;
revoke all on function public.awaed_normalized_lead_phone(text) from public,anon,authenticated;
grant execute on function public.awaed_normalized_lead_phone(text) to service_role;
create index customer_requests_interest_normalized_phone_created_idx
 on public.customer_requests(public.awaed_normalized_lead_phone(phone),created_at desc)
 where category='interest';
create function public.awaed_flag_duplicate_interest() returns trigger
language plpgsql security definer set search_path='' as $$
declare canonical text;
begin
 new.duplicate_within_24h:=null;
 if new.category <> 'interest' then return new; end if;
 canonical:=public.awaed_normalized_lead_phone(new.phone);
 if canonical is null then return new; end if;
 -- Serialize requests for the same canonical number; no extra stored phone or identifying hash.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(canonical,82613));
 new.duplicate_within_24h:=exists(
  select 1 from public.customer_requests r
  where r.category='interest' and r.id<>new.id and public.awaed_normalized_lead_phone(r.phone)=canonical
    and r.created_at >= statement_timestamp()-interval '24 hours'
    and r.created_at <= statement_timestamp() and coalesce(r.submission_kind,'public')='public'
 );
 return new;
end;
$$;
revoke all on function public.awaed_flag_duplicate_interest() from public,anon,authenticated;
create trigger awaed_flag_duplicate_interest before insert on public.customer_requests
 for each row execute function public.awaed_flag_duplicate_interest();

-- Only a verified admin with MFA may classify an existing request.
create function public.awaed_classify_interest(request_id uuid, kind text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(public.is_admin(),false) or coalesce(auth.jwt()->>'aal','')<>'aal2' then
  raise exception 'not authorized' using errcode='42501';
 end if;
 if kind is null or kind not in ('public','internal','test') then raise exception 'invalid kind' using errcode='22023'; end if;
 update public.customer_requests set submission_kind=kind where id=request_id and category='interest';
 return found;
end;
$$;
revoke all on function public.awaed_classify_interest(uuid,text) from public,anon,authenticated;
grant execute on function public.awaed_classify_interest(uuid,text) to authenticated;
