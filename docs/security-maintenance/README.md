# Security & CRM maintenance — isolated review
Base: 63ef0da. No merge, deploy, database changes, secret changes, or paid upgrades are authorized.

## Scope and verified baseline
- Preview metadata (read only): RLS enabled for all 12 public tables; 2 admin accounts, 0 with a verified MFA factor; leaked password protection disabled.
- Quote ownership and active membership policies present; private CRM/resale and requests restricted. No write or destructive tests against remote databases.
- Some public tables grant TRUNCATE/TRIGGER/REFERENCES to API roles. These privileges are unnecessarily broad (ordinary PostgREST cannot directly issue arbitrary SQL/TRUNCATE); revoke as defense in depth.
- An unused public SECURITY DEFINER estimate RPC can expose selected unpublished Doha prices. Current getDohaPreviewEstimates reads published plots. Confirm any external callers before revoking. Preserve approved prices and geometry.
- Public inquiries currently allow direct insert through Data API, bypassing application rate limiting. This branch switches validated inquiry writes to the existing server-only service client. The reviewed SQL removes direct inserts. Both changes must be coordinated; verify the secret is configured without exposing its value. Prefer a dedicated least-privilege server credential in a later approved design.
- CSP is Report-Only, not enforced. Inspect console and collect sanitized violations using local browser tests. Do not collect URL query strings containing customer data. Inventory actual map/style/tile/font/analytics origins. Next hydration inline scripts need a tested nonce/hash strategy; do not blindly add unsafe-inline to script-src. Only enable enforcement after all routes, maps, admin forms and PDF generation pass.
- Staff quote amounts come from server and are recalculated. Draft decision: each configured site-profile default is also the maximum for staff; missing limit blocks issuance. Admin can still enter per-quote rates within existing 0–100 validation. This is a proposed commercial policy, NOT an approved change to fee defaults. Confirm limits with owner and consider separate staff cap settings before adoption. Do not alter rates in existing quotes.
- Customer and quote history now use bounded server-side pagination and search. Unified register selects a source and pages it (no duplicate copy of customer data). Old direct route remains protected by RLS. Validate PostgREST escaping and query behavior against synthetic local data, including apostrophe, quotes, percent, comma and Arabic text. Search URLs may contain PII; avoid logging query strings; consider POST-based search for confidential environments.

## Auth activation — requires approval
- Password protection: enable leaked-password protection in Supabase Auth only if available on the existing plan; Pro or above according to official docs. Do not purchase/upgrade automatically. Verify compromised password rejection with synthetic accounts; enforce strong unique passwords and MFA regardless. Review password minimum, secure reset, token expiry and session revocation.
  Reference: https://supabase.com/docs/guides/auth/password-security
- MFA: 2 preview admins have no verified factor. Do not immediately require AAL2 or lock them out. Prepare TOTP enrollment and challenge/verify screens, secure recovery procedure, server AAL2 guard for every privileged admin route/action (including exports and requireSales admin path), and database-side AAL2 enforcement for privileged operations; do not rely on UI alone. Review password recovery separately (current requireRecoveryAdmin calls requireAdmin). Validate authorized admins can enroll, challenge, recover and sign out; AAL1 admin denied data access after rollout. Stage first with synthetic accounts. Require at least two enrolled administrators and a documented recovery route before enforcement.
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
4. Review quote limit decision, auth plan and retention decisions; complete MFA implementation and full CSP enforcement separately after successful tests.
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
