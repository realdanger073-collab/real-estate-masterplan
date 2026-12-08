# Security, MFA, CSP & Release Hardening — Verified Status (2026-12-08)

Branch: `antigravity/awaed-review` (based on unified baseline `2aae07c`). No production mutation, `main` merge, database migration on production, or paid service activation was performed.

## Completed and Verified Controls
- **HTTPS Content-Security-Policy & HSTS (`next.config.ts`):**
  - Every HTTPS deployment origin (isolated Preview `awaed-real-estate-preview.realdanger073.workers.dev`, canonical `awaedreal.sa`, `www.awaedreal.sa`, and HTTPS CI smoke checks) enforces `Strict-Transport-Security: max-age=86400; includeSubDomains` and a full resource-level `Content-Security-Policy` compatible with Next.js 15 hydration, MapLibre GL 5 WebGL blob workers (`worker-src 'self' blob:`, `'wasm-unsafe-eval'`), local variable brand fonts, gallery MP4 videos (`media-src 'self' https: blob:`), Supabase HTTPS/WSS endpoints, and consent-gated GTM (`https://www.googletagmanager.com`), while maintaining `Content-Security-Policy-Report-Only` to monitor inline script elimination without breaking static page caching.
  - Loopback HTTP development/test servers still enforce baseline framing, plugin, `base-uri`, and `form-action` protections (`object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`).
- **Administrator TOTP Multi-Factor Authentication (`/admin/mfa`):**
  - Integrated TOTP enrollment, QR/manual key setup, Arabic-Indic digit normalization, pending-factor reload recovery, and session verification at `/admin/mfa` (linked from the `AdminWorkspace` header).
  - Server-side `AAL2` enforcement across `requireAdmin()` and admin `requireSales()` paths (covering admin screens, Server Actions, CSV/XLSX exports, and admin quote management) is gated behind `AWAED_REQUIRE_ADMIN_MFA=1` so existing administrators can enroll at least two verified TOTP factors and verify password recovery before mandatory enforcement is switched on.
- **Compile-Time Server Secret Boundaries (`import "server-only"`):**
  - Enforced `import "server-only"` across `lib/supabase/admin.ts`, `lib/supabase/recovery.ts`, `lib/supabase/sales-auth.ts`, `lib/supabase/sales-service.ts`, `lib/marketing-server.ts`, and `lib/rate-limit.ts` so server credentials (`SUPABASE_SALES_ADMIN_KEY`, `AWAED_RECOVERY_SIGNING_KEY`, `UPSTASH_REDIS_REST_TOKEN`) can never be imported into client bundles.
- **Admin & Export Route Authorization:**
  - Verified server-side authentication and role checks across all `/admin/**` pages, Server Actions, and export endpoints (`/admin/clients/export`, `/admin/inquiries/export`, `/admin/interest/export`, `/admin/pricing/export`, `/admin/pricing/reconciliation`, `/admin/campaigns/export`), plus immutable RLS quote ownership rules in `supabase/migrations/20261202120000_sales_memberships.sql`.
- **Marketing & Snapchat Ads Policy (`lib/marketing-policy.ts`):**
  - Removed the excluded Snapchat account (`fahd-amer01`) from `lib/opening-settings.ts`.
  - Restricted Snapchat Ads integration and reporting exclusively to the owner-approved Windsor.ai account `مسوق عقاري Self Service` (`50c0445c-4017-4829-a2ea-9a8e2d14b8ad`), kept strictly separate from the public `@awaedreal` social profile and with zero active ad campaigns.

## Pre-Production Release Gates (Require Explicit Owner Action)
1. Enroll at least two administrator accounts in TOTP via `/admin/mfa` on the target environment, verify `/admin/forgot-password` recovery, then set `AWAED_REQUIRE_ADMIN_MFA=1`.
2. Confirm encrypted Supabase schema/data/Storage backups and isolated restore test before production cutover.
3. Keep `AWAED_INDEXING_ENABLED=0` and `AWAED_GA4_ENABLED=0` until final owner launch sign-off on `https://awaedreal.sa` and privacy/retention policy approval.
