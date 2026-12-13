BEGIN;
-- Synthetic PostgreSQL fixture only; the managed project already defines auth.jwt().
CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
GRANT EXECUTE ON FUNCTION auth.jwt() TO postgres,authenticated;
SET LOCAL ROLE postgres;
CREATE TABLE public.customer_requests(
 id uuid primary key, category text, project text,name text,phone text,email text,land_location text,land_area numeric,partnership_type text,notes text,status text,created_at timestamptz default statement_timestamp(),plot_id uuid,assigned_to uuid,followup_on date,internal_notes text,read_at timestamptz,marketing_visit_id uuid,utm_source text,utm_medium text,utm_campaign text,utm_content text);
ALTER TABLE public.customer_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.customer_requests FROM public,anon,authenticated,service_role;
GRANT SELECT,UPDATE(status,assigned_to,followup_on,internal_notes,read_at) ON public.customer_requests TO authenticated;
GRANT INSERT ON public.customer_requests TO service_role;
CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT auth.uid()='11111111-1111-4111-8111-111111111111'::uuid $$;
INSERT INTO public.customer_requests(id,category,status,phone,created_at) VALUES ('11111111-1111-4111-8111-111111111119','interest','new','0500000011',statement_timestamp()-interval '25 hours');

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

DO $$BEGIN
 IF has_column_privilege('authenticated','public.customer_requests','click_id','SELECT') OR has_column_privilege('authenticated','public.customer_requests','submission_kind','UPDATE') OR has_column_privilege('anon','public.customer_requests','source','SELECT') THEN RAISE EXCEPTION 'identifier access not restricted'; END IF;
 IF NOT has_column_privilege('authenticated','public.customer_requests','duplicate_within_24h','SELECT') OR NOT has_column_privilege('authenticated','public.customer_requests','status','UPDATE') THEN RAISE EXCEPTION 'grant drift'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.customer_requests WHERE id='11111111-1111-4111-8111-111111111119' AND event_id=id AND source IS NULL AND submission_kind IS NULL AND duplicate_within_24h IS NULL) THEN RAISE EXCEPTION 'historical row changed'; END IF;
END$$;
SET LOCAL ROLE service_role;
INSERT INTO public.customer_requests(id,category,phone,source,source_confidence,medium,campaign,click_id,first_touch,last_touch,landing_url,ua_family) VALUES ('22222222-2222-4222-8222-222222222222','interest','0500000011','tiktok','high','paid_social','test','abc','{"source":"tiktok"}','{"source":"tiktok"}','https://awaedreal.sa/doha','tiktok');
INSERT INTO public.customer_requests(id,category,phone) VALUES ('33333333-3333-4333-8333-333333333333','interest','+966500000011');
INSERT INTO public.customer_requests(id,category,phone) VALUES ('44444444-4444-4444-8444-444444444444','interest','٠٥٠٠٠٠٠٠١١');
INSERT INTO public.customer_requests(id,category,phone,submission_kind) VALUES ('55555555-5555-4555-8555-555555555555','interest','0500000012','test');
INSERT INTO public.customer_requests(id,category,phone) VALUES ('66666666-6666-4666-8666-666666666666','interest','966500000012');
SET LOCAL ROLE postgres;
DO $$BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.customer_requests WHERE id='22222222-2222-4222-8222-222222222222' AND event_id=id AND click_id='abc' AND duplicate_within_24h=false) THEN RAISE EXCEPTION 'first request failed'; END IF;
 IF (SELECT count(*) FROM public.customer_requests WHERE id in ('33333333-3333-4333-8333-333333333333','44444444-4444-4444-8444-444444444444') AND duplicate_within_24h=true)<>2 THEN RAISE EXCEPTION 'phone normalization duplicate failed'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.customer_requests WHERE id='66666666-6666-4666-8666-666666666666' AND duplicate_within_24h=false) THEN RAISE EXCEPTION 'test excluded failed'; END IF;
END$$;
SET LOCAL ROLE authenticated;
DO $$BEGIN
 PERFORM set_config('request.jwt.claim.sub','99999999-9999-4999-8999-999999999999',true);
 PERFORM set_config('request.jwt.claims','{"sub":"99999999-9999-4999-8999-999999999999","aal":"aal2"}',true);
 BEGIN PERFORM public.awaed_classify_interest('22222222-2222-4222-8222-222222222222','internal'); RAISE EXCEPTION 'unauthorized classification allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
 PERFORM set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","aal":"aal1"}',true);
 BEGIN PERFORM public.awaed_classify_interest('22222222-2222-4222-8222-222222222222','internal'); RAISE EXCEPTION 'no MFA classification allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","aal":"aal2"}',true);
 IF NOT public.awaed_classify_interest('22222222-2222-4222-8222-222222222222','internal') THEN RAISE EXCEPTION 'admin classification failed'; END IF;
END$$;
SET LOCAL ROLE postgres;
DO $$BEGIN IF NOT EXISTS(SELECT 1 FROM public.customer_requests WHERE id='22222222-2222-4222-8222-222222222222' AND submission_kind='internal') THEN RAISE EXCEPTION 'classification verification failed'; END IF; IF (SELECT count(*) FROM public.customer_requests)<>6 THEN RAISE EXCEPTION 'row deleted'; END IF; END$$;
ROLLBACK;
SELECT 'LEAD_QUALITY_LOCAL_OK';
