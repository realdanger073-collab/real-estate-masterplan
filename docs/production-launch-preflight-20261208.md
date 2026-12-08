# Production launch preflight - 2026-12-08

Owner authorized official launch on https://awaedreal.sa and Google indexing.
Candidate: 858912217515c78b0dea817cabb043626a57779b.
Preview deployment 47999835218 succeeded; Preview Worker version beede508-def0-4af7-9c95-da17df214202 (100%).
Production application Worker version 46850412-dad2-4d57-85ab-14ec9ab0e459 (100%).
Both .sa hostnames and .com currently serve the separate coming-soon Worker. Keep .com unchanged.
Production public pages currently have noindex, nofollow. The Google domain-verification TXT record exists; Search Console access and indexing submission have not been independently verified.
Production build target: NEXT_PUBLIC_SITE_URL=https://awaedreal.sa, AWAED_INDEXING_ENABLED=1, GA4 disabled pending consent/marketing approval. No publication or domain binding change.

## Blocking data differences (read-only verification)
- Production Supabase project vactyvjgpemngcjnzadr: 0 plots, 0 inquiries, 0 offers, 0 project content, 0 services, 1 auth user and 1 profile.
- Isolated Preview kjajmbhuntdouhockaao: 71 published non-demo Doha plots, sum of stored prices 179027412.00 SAR.
- Production plots lacks project_key; customer_requests, sales_members and guest_invitations are missing. Production custom ledger ends at 20261129. Supabase migration history is empty; reconcile custom ledger and actual catalog, not blind replay.
- Production Worker lacks AWAED_RECOVERY_SIGNING_KEY and SUPABASE_SALES_ADMIN_KEY binding names. Never copy Preview credentials or test customer data. Verify separate production credentials, Redis, storage and all RLS policies.
- No fresh restorable production backup confirmed. No database CLI or database connection environment variable was found on the connected laptop; use an authorized encrypted export/provider backup before schema changes.

## Release gates (do not bypass)
1. Verify fresh production backup and rollback path. Review outstanding migrations and security policies against current production catalog and the tested Preview schema. Preview-only manual SQL must not be applied blindly to production.
2. Apply reviewed changes to production, verify RLS, separate production credentials and admin access. Import only approved published inventory and approved content; exclude demo records, Preview leads, employee accounts, test campaigns and credentials. Confirm 71 plots and approved price rates, Bashaer hidden.
3. Build official origin with production publishable key only; verify API URL, correct runtime bindings and fail-closed inquiry handling. Preserve MFA recovery, no paid services or ads. Test on production application Worker before routing .sa traffic.
4. Verify public Arabic/English routes, prices, maps, contact requests and administration, private routes noindex, canonical/hreflang and sitemap. Roll back on a critical failure. The existing preview workflow must not be used to deploy production. Do not merge main merely to publish.
5. Bind awaedreal.sa and www.awaedreal.sa to verified production release, retaining HTTPS and redirecting www to canonical if needed. Keep Preview noindex. Submit official sitemap in Search Console only when publicly accessible; request indexing of the Arabic homepage and important projects. Index inclusion/ranking remains Google's decision.
