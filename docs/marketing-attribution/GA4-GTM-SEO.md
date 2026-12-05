# GA4, GTM and indexing preparation — no deployment

## Findings (read-only checks, 2026-12-06 Riyadh)
- Official .sa, www .sa and .com domains currently route to the separate awaed-coming-soon Worker, not the complete website. Its response adds X-Robots-Tag: noindex, nofollow. Do not change the Worker, DNS or production.
- The full site's previous GTM code excluded preview, rejected every query/hash and omitted several project/public routes. The connected GA4 report had no rows in the examined range; Search Console returned zero impressions/clicks for the two available days. Neither proves absence of visits. GTM container contents and the GA4 web measurement ID have not been verified.
- Previous marketing CI run 47570281503: data tests, worker tests and TypeScript passed; public browser suite 110 passed, 12 skipped. Admin suite 62 passed and 4 failed, all tests/admin/portfolio-preview.spec.ts expecting Shop 1 / محل 1 after navigating portfolio plans. Do not change engineering map behavior or weaken those tests in this marketing task. Coordinate with Codex separately.

## Prepared website behavior
- AWAED_GA4_ENABLED=1 is an explicit release gate (default disabled). Only exact official .sa/www hosts, HTTPS and approved public paths are measured. No test or preview traffic enters production GA4.
- GTM container GTM-M92HQPB5 is unchanged. Consent is mandatory before loading it; ads storage, personalization and user data remain denied. Rejecting or withdrawing consent reloads without loading GTM.
- Page-view payload uses awaed_page_location, awaed_page_referrer and event awaed_page_view. Includes allowlisted utm_source, utm_medium and known generic utm_campaign values only; fragments, arbitrary query values, private referral codes and names are omitted from the emitted data layer. Consecutive identical sanitized page locations do not create extra page views; removing ref therefore does not create another page view.
- Event awaed_generate_lead is emitted only after a stored customer request or successful inquiry (honeypot responses are not leads); awaed_whatsapp_click and awaed_phone_click are separate interaction metrics. No contact text/number/ID is intentionally sent in those events.
- Important: a third-party GTM container running on a page can independently access raw browser URLs and DOM. Do not enable the gate until its tags, triggers and variables have been reviewed. Existing campaign analytics remain first-party and independent. No Snapchat or TikTok tag or API activated.

## GTM configuration checklist — not applied
1. In GA4 Admin > Data streams, select the Awaed Real Estate web stream and copy the actual measurement ID. Do not guess it. In GTM confirm the correct container and published versions, compare all tags and destinations, then create a new unpublished workspace.
2. Google tag: initialize only on awaed_analytics_ready, consent granted, official hosts and allowed public paths. Set send_page_view=false, page_location and page_referrer to Data Layer variables awaed_page_location / awaed_page_referrer. Disable history-based automatic page views in GA4 enhanced measurement and disable unreviewed automatic form/click/outbound collection and any tag reading raw URLs, form values or DOM; inspect requests. Do not configure user_id, enhanced conversions, advertising or customer matching.
3. Map custom-event triggers:
   - awaed_page_view -> GA4 page_view, with sanitized location/referrer parameters.
   - awaed_generate_lead -> GA4 generate_lead (mark key event only after successful test; not a sale).
   - awaed_whatsapp_click -> GA4 whatsapp_click.
   - awaed_phone_click -> GA4 phone_click.
   Ensure each event fires once, tags require consent, and initialization completes before event collection. Preserve existing container configuration until reviewed; no double Google tags.
4. Verify with Tag Assistant and GA4 DebugView on an authorized isolated test stream/workspace before production enablement. Inspect network payloads for PII and raw URL, test all routes and UTM, decline/withdraw, direct/return visits, errors and successful forms, SPA navigation, repeated clicks, private paths and opaque link metadata. Compare one synthetic arrival and one saved synthetic lead against first-party figures without sending real customer data. Realtime may not agree with daily reports immediately. This test cannot be completed with read-only Windsor reporting alone.
5. Only after approval: publish the reviewed GTM workspace and enable the website gate on the approved full site. Do not modify the coming-soon service as part of this branch.

## SEO release gate
- AWAED_INDEXING_ENABLED=1 and NEXT_PUBLIC_SITE_URL=https://awaedreal.sa are both required for an indexable full-site build. Default blocks crawling in robots.txt and adds noindex/no-follow headers and metadata; preview stays blocked even if the flag is set.
- Prepare canonical/hreflang pairs for Doha, Riwa and station aliases, projects index metadata and remove duplicate public sitemap entries. Sitemap contains only known public routes, published non-demo properties and published projects; no admin/invite/referral links. It remains available for local validation but should not be submitted from preview.
- On approved launch only: verify that the official domain serves the approved full-site Worker; check robots.txt, X-Robots-Tag and meta robots for public routes, canonical host, hrefLang reciprocity, sitemap HTTP/XML/URLs, private routes noindex, HTTPS and www/.com canonical redirects. Submit https://awaedreal.sa/sitemap.xml in Search Console after live verification; inspect important pages and request indexing as appropriate. Indexing is not guaranteed or instantaneous.
- Smoke script defaults to non-indexable builds; set SMOKE_EXPECT_NOINDEX=0 only for an explicitly approved indexable full-site build.
- Existing production/preview, database and GTM settings were not changed. See official documentation: https://developers.google.com/analytics/devguides/collection/ga4/measure-spa-gtm and https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls.
