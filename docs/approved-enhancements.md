# Approved Awaed enhancements — 2026-11-30

Scope: maintenance/admin-config-hardening only. No deployment, main merge, production DB changes, paid subscriptions or fabricated property data. Coordinate with Codex local changes before modifying shared components.

## 1. Baseline
Reviewed AGENTS.md, package.json, validation workflow, admin dashboard data, public property list/detail, masterplan viewer, robots, sitemap, manifest and site URL. Existing public queries exclude demo and unpublished plots. Masterplan still uses a static image. Manifest and sitemap already exist; installability and indexing need verification.

## 2. Customer experience
- Google Maps Roadmap only, verified WGS84 parcel geometry, no satellite toggle. Require verified DWG CRS/control points and approved inventory before showing clickable parcels. Keep honest fallback.
- Shared filters for plot/block, area, price and status; null prices remain unknown.
- Compare up to three published non-demo plots, favorites stored locally without login, tolerate unavailable storage and removed listings.
- Share canonical property link via WhatsApp; direct sales CTA uses verified configured sales number, never invent one.
- Similar plots ranked deterministically by comparable area/price and availability; exclude current plot and unpublished/demo data.

## 3. Sales and marketing
- Printable bilingual property fact sheet with locally generated QR to canonical property URL; omit unverified fields, show status and date.
- Aggregate property views and WhatsApp click events (not completed sales); rate limit, validate IDs, no raw personal identifiers, admin-only reporting. Review privacy and retention before enabling.
- Nearby amenities from verified sources; no invented distances or travel times. Google Maps/Places billing and restrictions require approval.
- License and verification fields only from official company records; hide missing values, review applicable Saudi advertising requirements.

## 4. Platform
- Existing manifest: verify square 192/512 icons, installability and mobile behavior; no offline caching of admin, auth, API or stale inventory.
- Monitor health and errors without exposing secrets; configure alerts only with approved destination. Document backup and restore procedure; verify actual Supabase plan capabilities, test restore only in isolation.
- SEO: canonical/hreflang, sitemap for published real plots, preview noindex, structured data only from verified fields; optimize images and lazy-load maps. Never block required public rendering assets.
- Keep GitHub validation, Cloudflare preview and isolated Supabase boundaries; no new paid dependency without approval.

## 5. Acceptance
Run npm ci, typecheck, build, public and admin Playwright, preview rate-limit tests, route smoke, OpenNext build and Wrangler preview dry-run. Add tests for filters, comparison, favorites, sharing, missing data, demo exclusion, RTL/LTR, mobile, privacy, preview indexing and cache safety. Report actual results and blockers; no deployment. This document is a plan, not evidence of implementation or passing tests.
