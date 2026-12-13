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
