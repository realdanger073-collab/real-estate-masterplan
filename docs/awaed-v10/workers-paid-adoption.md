# AWAED — Workers Paid adoption (13 December 2026)

The owner confirmed a Workers Paid subscription and showed the account usage dashboard with 10M monthly requests, 30M CPU milliseconds, 20M observability events and 6K build minutes. No extra purchases or plan changes were made by this session.

## Post-upgrade evidence
- Existing deployed Preview candidate: d51719f (previously verified), documentation baseline c17a8e5.
- Fully drained route smoke: 55/55, exit 0.
- Bounded load: 45/45 at concurrency 1, 2 and 3, zero 5xx, cache hits 0/2/2. No retries.
- Cloudflare aggregate read-only dry query for Preview, requested 2026-12-13T01:12:00Z–01:20:00Z (collected shortly after 01:14 UTC, only available logs): 84 HTTP 200, 8 HTTP 307, 6 HTTP 404, all outcome ok, no exceededCpu/5xx observed. HTTP 200 p95 CPU 176 ms, max 455 ms. This is a limited observation, not an SLA or confirmation of every future execution.
- Production branch readback 6079ab131e04c50ecd9f791e47eb5356728113ec unchanged. No database writes, campaign changes, production deployment or extra billing changes.

## Resource utilization
| Capability | Adopted use / decision |
| --- | --- |
| Workers Standard | Existing production, preview and standalone landing Workers; use the increased CPU budget for real renders rather than artificially raising per-invocation limits. Continue optimize actual CPU. |
| Static assets and edge cache | Existing asset binding and safe preview cache; keep private pages, cookie/authorization/RSC requests, lead forms, inventory visibility and tracking uncached where required. No global cache-everything rule. |
| Durable Objects | Existing isolated Preview rate limiter and property-interest components; keep them isolated. Review usage before any production migration. |
| Observability | Existing enabled configuration; use aggregated CPU/outcome monitoring and sanitized evidence. Do not publish raw personal logs. Review actual usage and retention. |
| Workers Builds | Included allowance as shown by owner. Existing GitHub Actions deployment gate remains authoritative; no duplicate automatic build/deployment pipeline. |
| KV / Hyperdrive | Evaluate for non-sensitive stable public configuration or measured database bottlenecks; not needed merely to consume an allowance. Supabase remains source of truth. No additional storage namespaces, direct DB connection or data transfer authorized. |
| Queues / Workflows | Future optional reliable asynchronous tasks if needed; avoid duplicating existing CRM and altering current lead journey. |
| Spending control | No account cap set in screenshot. Recommend email usage alert first, rather than hard cap that can reject all Workers. Separate product overages and tax may apply. No cap or alert changed by this session. |

References: https://developers.cloudflare.com/workers/platform/pricing/ ; https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/workers/platform/spend-management/ ; https://developers.cloudflare.com/observability/pricing/

## Acceptance
Post-upgrade bounded stability gate passed this round. Continue telemetry, full hosted browser/CRM acceptance and production-specific migration procedure before promotion. Existing current compliance and ad QA receipt gates remain open; future Saudi hosting/Nafath/integration/platform project scope remains as approved in corporate-operational-roadmap.md. No production release authorized.

## Further post-upgrade validation

Three hosted Chromium/WebKit customer journeys passed, with two mobile sessions run concurrently: plot selection, interest form opening, and campaign UTM preservation. No customer submissions or vendor requests. The isolated hosted QA tracking harness passed six unique dataLayer events, QA-only GTM container, blocked unapproved session, and consent revocation; vendor network intercepted, so provider receipt remains open. [Browser evidence](evidence/critical-prelaunch/paid-browser.json) and [tracking evidence](evidence/critical-prelaunch/paid-tracking.json).

Cloudflare usage alert setup offered: 8M requests per billing period (80% of included 10M). Account showed one existing budget alert and no existing request usage alert. Activation requires owner click in Cloudflare alert card; not claimed active. Request alert does not cover CPU or other billed products. No hard spending cap or new product enabled.
