-- Add nullable allowlisted lead attribution fields; historical rows remain unchanged.
alter table public.customer_requests
 add column utm_source text,
 add column utm_medium text,
 add column utm_campaign text,
 add column utm_content text,
 add constraint customer_requests_utm_attribution_check check (
 (utm_source is null and utm_medium is null and utm_campaign is null and utm_content is null)
 or (
  utm_source is not null and utm_source in ('snapchat','tiktok','google','instagram','facebook','bing','youtube','newsletter')
  and utm_medium is not null and utm_medium in ('paid_social','influencer','organic_social','cpc','organic','referral','email','social')
  and utm_campaign is not null and utm_campaign in ('awaed_marketing','doha_marketing','riwa1_marketing','riwa2_marketing','al_bashayer_marketing','dhahban_marketing','ar_marketing','en_marketing','doha_launch_dec26','doha_opening_202612')
  and (utm_content is null or (utm_campaign in ('doha_launch_dec26','doha_opening_202612') and utm_content in ('developer','opening','time','next','land','time_machine','v01_opening','v02_time_machine')))
 )
);

alter table public.inquiries
 add column utm_source text,
 add column utm_medium text,
 add column utm_campaign text,
 add column utm_content text,
 add constraint inquiries_utm_attribution_check check (
 (utm_source is null and utm_medium is null and utm_campaign is null and utm_content is null)
 or (
  utm_source is not null and utm_source in ('snapchat','tiktok','google','instagram','facebook','bing','youtube','newsletter')
  and utm_medium is not null and utm_medium in ('paid_social','influencer','organic_social','cpc','organic','referral','email','social')
  and utm_campaign is not null and utm_campaign in ('awaed_marketing','doha_marketing','riwa1_marketing','riwa2_marketing','al_bashayer_marketing','dhahban_marketing','ar_marketing','en_marketing','doha_launch_dec26','doha_opening_202612')
  and (utm_content is null or (utm_campaign in ('doha_launch_dec26','doha_opening_202612') and utm_content in ('developer','opening','time','next','land','time_machine','v01_opening','v02_time_machine')))
 )
);

comment on column public.customer_requests.utm_source is 'Consented, allowlisted campaign-link label; not a verified advertising identity.';
comment on column public.inquiries.utm_source is 'Consented, allowlisted campaign-link label; not a verified advertising identity.';
