# Security & CRM maintenance — isolated review
Base: 63ef0da. No merge, deploy, database changes, secret changes, or paid upgrades are authorized.

## Scope and verified baseline
- Preview metadata (read only): RLS enabled for all 12 public tables; 2 admin accounts, 0 with a verified MFA factor; leaked password protection disabled.
- Quote ownership and active membership policies present; private CRM/resale and requests restricted. No write or destructive tests against remote databases.
- Some public tables grant TRUNCATE/TRIGGER/REFERENCES to API roles. These privileges are unnecessarily broad (ordinary PostgREST cannot directly issue arbitrary SQL/TRUNCATE); revoke as defense in depth.
- An unused public SECURITY DEFINER estimate RPC can expose selected unpublished Doha prices. Current getDohaPreviewEstimates reads published plots. Confirm any external callers before revoking. Preserve approved prices and geometry.
- Public inquiries currently allow direct insert through Data API, bypassing application rate limiting. This branch switches validated inquiry writes to the existing server-only service client. The reviewed SQL removes direct inserts. Both changes must be coordinated; verify the secret is configured without exposing its value. Prefer a dedicated least-privilege server credential in a later approved design.
- CSP defaults to Report-Only. The staged policy gives Next hydration scripts a per-request nonce. Keep monitoring map, font, analytics, admin form and PDF routes before live enforcement. Record directive names without URL query strings containing customer information.
- Staff quote amounts come from server and are recalculated. Draft decision: each configured site-profile default is also the maximum for staff; missing limit blocks issuance. Admin can still enter per-quote rates within existing 0–100 validation. This is a proposed commercial policy, NOT an approved change to fee defaults. Confirm limits with owner and consider separate staff cap settings before adoption. Do not alter rates in existing quotes.
- Customer and quote history now use bounded server-side pagination and search. Unified register selects a source and pages it (no duplicate copy of customer data). Old direct route remains protected by RLS. Validate PostgREST escaping and query behavior against synthetic local data, including apostrophe, quotes, percent, comma and Arabic text. Search URLs may contain PII; avoid logging query strings; consider POST-based search for confidential environments.

## Auth activation — requires approval
- Password protection: enable leaked-password protection in Supabase Auth only if available on the existing plan; Pro or above according to official docs. Do not purchase/upgrade automatically. Verify compromised password rejection with synthetic accounts; enforce strong unique passwords and MFA regardless. Review password minimum, secure reset, token expiry and session revocation.
  Reference: https://supabase.com/docs/guides/auth/password-security
- MFA: the recorded preview baseline had two admins and zero verified factors. The staged TOTP screens and AAL2 guards cover privileged admin routes, server actions, exports and the admin sales path. Password recovery has a separate signed flow. Rehearse with synthetic accounts, then verify at least two enrolled administrators and the recovery route before activating app or database enforcement.
  Reference: https://supabase.com/docs/guides/auth/auth-mfa/totp
  Reference: https://supabase.com/docs/guides/database/postgres/row-level-security

## Customer information lifecycle — approval needed
- Data inventory: inquiries, customer_requests, project_content crm/resale/sales-quote entries, audit logs, CSV exports, quote PDFs and backup copies. No real customer data in test fixtures or logs.
- Existing optimistic update (updated_at) for manual CRM preserved. Review concurrent request status changes and permission to delete inquiries. Audit draft records metadata only, not names/phones/emails/free text.
- Require owner-approved purpose and retention periods by record class (no invented legal duration), access role, deletion/anonymization workflow, documented exceptions for active transactions or legal holds, approval trail and restore/backups expiration. Require proof of requester authority, locate duplicates across sources, and verify deletion/anonymization in authorized environments. Restrict CSV/PDF distribution and downloads. Immutable quote records may require a deliberate retention/anonymization design; do not bypass immutability or delete records automatically. Do not perform any deletion now.
- Review privacy notice and data rights obligations with the responsible person before choosing retention periods; no legal compliance certification is claimed.

## Release gate (not authorized here)
1. Reconcile branch against latest Codex work after completion; review conflicts without overwriting map changes.
2. Run TypeScript, local isolated Playwright admin and public suites, Cloudflare build without deploy. Test multiple employees, inactive users, anonymous visitors and admins, old quote access, 200+ customer records, 100+ quotes and all special characters.
3. Rehearse SQL ONLY on a disposable local database. Verify exact constraint names, grants, trigger execution, audit actor attribution, no PII in logs, RLS and service-client behavior. Test inquiry rate limit and denied direct insert with synthetic data. Compare all before/after data counts and grants; do not run destructive SQL on remote.
4. Review quote limits and retention decisions. Approve MFA and CSP activation separately after staging and review.
5. Prepare rollback and release order (deploy server-only inquiry path before revoking old insert permission, or coordinate atomic maintenance window); the staff-account update expects last_changed_by column, so add that before deploying the code. No apply/publish without explicit owner approval.

## Verification on 6 December 2026

- Project validation run [47534894778](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/47534894778) passed on the branch baseline, commit `2d89075`, with 110 public and 58 admin browser tests, TypeScript, Next.js build, route smoke checks, and zero reported production dependency vulnerabilities.
- Cloudflare compatibility run [47536964962](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/47536964962) passed on the same commit. It built OpenNext, exercised the preview limiter in workerd, and checked the health endpoint and Arabic homepage locally.
- In disposable PostgreSQL (PGlite), applied the repository schema and migrations, followed by the review SQL. Existing row counts were identical before and after. Verified the restricted grants, public plot visibility, existing quote ownership across four synthetic accounts, service-role inquiry insert, and 10 audit entries with only the expected metadata. Fixed the request audit flag so a new unassigned record reports no assignment change.
- Fixed literal CRM and quote search. PostgREST treats asterisks as wildcards with ILIKE, so the changed routes now use a case-insensitive regex with escaped metacharacters. Verified literal matches in PostgreSQL JSON fields and pagination with more than 200 synthetic customers and more than 100 quotes. Windows Application Control blocked starting the standalone PostgREST binary, so the local application tests use the HTTP fixture.
- With Node.js 24 and npm 10.8.2, the local Next.js build, smoke checks across 35 routes, and 14 focused Playwright admin tests passed. The browser tests covered literal search and pagination, quotes, and inquiry persistence on desktop and mobile. Chromium observed report-only script violations on /ar, /en, /doha and /admin/login.
- The full local browser runs were stopped after timeouts under concurrent execution. The two public cases and one admin case that timed out passed when rerun sequentially.

## Files
`01-review-only.sql` intentionally outside supabase/migrations; it is a review draft, never auto-applied. This branch is not deployment-ready until tests and approvals above are complete.

## Staged CSP, administrator MFA and API checks

- HTML receives a per-request nonce in the middleware policy and in Next's rendered scripts. The policy uses report-only mode by default. Set `AWAED_CSP_MODE=enforce` for an isolated enforcement run. Nonced pages render on request and use private, no-store responses. Inline styles remain allowed for the existing UI and print layouts. The development policy allows the development runtime and hot reload. Production script policy allows self, the nonce, and the existing consent-gated Tag Manager origin.
- Visit `/admin/mfa` after normal sign-in to enroll a TOTP factor. With `AWAED_REQUIRE_ADMIN_MFA=1`, admin routes, actions, exports and admin access to sales require verified AAL2 claims. Active sales employees retain their scoped access. Signed password-recovery sessions can change the password and must sign in again before using MFA.
- `02-admin-mfa-review-only.sql` adds the AAL2 check to database policies that use `public.is_admin()`. Stage enrollment first and verify at least two administrator accounts and the recovery process before authorizing either enforcement switch. To reverse database enforcement, restore the previous `public.is_admin()` definition and grants from the approved schema state. Roll back the app requirement independently through its server-side setting.
- The maintenance workflow runs `node tests/postgrest/contract.mjs` on a Docker runner. It provisions a fresh PostgreSQL database on a private network and exposes only its PostgREST container on loopback, then removes both containers and their network. It exercises the real API with synthetic JWTs and records, both SQL review drafts, literal search, counts, pagination, public pricing visibility, inquiry permissions and admin AAL2.
- Windows and the Cloudflare runner hit the same `next/font` download error. The app now serves Alexandria v6 locally. All four WOFF2 files match the previous successful build byte for byte, and the licensed font retains its subset ranges and fallback metrics.

## Follow-up verification on 6 December 2026

- [Project validation 47588386212](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/47588386212) ran on `5727d42` and passed 110 public tests, then 60 admin tests, then the production build and route smoke checks. TypeScript and dependency audit also passed.
- The duplicate Windows public run on `5727d42` reported 86 passed, 11 flaky, 13 failures and 12 skipped. The Windows build hit the font download error. After the complete GitHub baseline passed, the duplicate Windows admin run was stopped to free the workstation for focused verification of the updated commit.
- [PostgREST contract](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/47589423927/job/145893643114) passed on `04f45ab` with PostgreSQL 17 and PostgREST 14.12. Both review drafts applied in the disposable database. Literal search, exact counts, pagination, public visibility, quote permissions, AAL2, the inquiry grant and request audit metadata passed.
- [Cloudflare compatibility 47589423939](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/47589423939) passed on `04f45ab`, including workerd rate limiting, OpenNext build and local worker smoke checks.
- Local production build and smoke passed across 35 routes. Enforced CSP produced zero script violations in Chromium on /ar, /en, /doha and /admin/login. The browser checked distinct per-request nonces, rewritten routes and recovery navigation on desktop and mobile.
- The initial CI CSP assertions included the empty placeholder inserted by the Next.js development overlay. The revised checks cover every non-empty inline script and verify actual policy violations. The workflow also checks CSP from the running production build.
- The revised local CSP tests passed on desktop and mobile. The required MFA tests passed on both devices, including enrollment, invalid-code feedback, verification after another login, and AAL1 denial for sales administration and the customer export.
- A late-hydrating MFA form could lose its enrollment state on an ordinary HTML submission. Verification now redirects to a stable result URL, and the server resumes the pending factor after a reload. The staged test covers an invalid code, a reload, and successful completion of the same enrollment.
