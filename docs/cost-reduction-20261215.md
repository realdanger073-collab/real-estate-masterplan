# Awaed cost reduction — isolated candidate

Production branch and live Worker are not changed by this candidate. The existing shared preview branch has independent design changes; do not overwrite or merge it wholesale into production. Preview uses its existing SQLite limiter. The candidate adds the same class to the production wrapper, retains all six rate-limit policies, uses a domain-separated keyed digest, and denies requests when the selected backend fails. The existing recovery signing key remains server-side; no new key or subscription is required.

## Acceptance gates (after the opening, never automatic)

- Wait until after 20:00 Asia/Riyadh on 2026-12-15. Confirm the event has ended and current production/preview heads.
- Require isolated QA, full release checks, valid inventory, rollback backup and live route checks. Use explicit approved SHA and select durable-object in the existing production workflow.
- Confirm login and forms with approved test accounts/isolated fixtures; never submit fabricated production leads or advertising conversions. Compare error rates and DO usage. Do not delete or rotate Upstash credentials.
- Rollback if necessary: use the approved release workflow with rate_limit_backend=upstash, preserving the DO class and migration. The two counter stores are distinct: switching starts a fresh window. Avoid repeated switches; schedule after event.
- Remove Upstash only after successful observation and separate approval. Cloudflare Durable Objects may incur usage charges beyond included allowances.

## Reporting and legacy hosting
- Use native GA4, Google Ads, TikTok Ads and Snapchat Ads reporting and internal marketing visit/lead totals; reconcile attribution windows and currency. Windsor remains connected until reports have been compared and dependencies checked. No advertising changes.
- Vercel has no runtime dependency in the inspected app/library/worker/config paths. Verify the Vercel account, old redirect URLs, deployments, DNS and billing before cancellation. No service deletion in this candidate.
- Targeted QA runs only for relevant changes, cancels obsolete runs, reuses npm caching, and does not deploy. Existing release security gates remain in place.
