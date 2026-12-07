# Preview-only security audit — 2026-12-07

## Already applied and verified in isolated Preview Supabase
- Migration 20261207160407 optimize_preview_profile_owner_rls:
  `alter policy "Users can read own profile" on public.profiles to authenticated using (id = (select auth.uid()));`
- Migration 20261207160911 harden_preview_legacy_estimates_and_admin_search_path:
  `alter function public.doha_preview_estimates() security invoker;`
  `alter function public.is_admin() set search_path = '';`
- Advisor no longer reports the profile initplan or the estimates SECURITY DEFINER warnings. SQL role checks confirmed no anonymous private rows, no admin access for a synthetic unrelated authenticated identity, an existing admin still recognized, and 71 published Doha plots.
- No production migrations were applied. Retain guest invitation capability (valid unrevoked expiring UUID bearer token). Do not enable paid leaked-password protection without approval.

## Pending coordinated cutover — NOT applied to live Preview yet
The existing inquiry action enforces five submissions per hour per trusted client IP but the public Data API INSERT grant bypasses it. Candidate uses existing server-only sales credential only on the exact isolated Preview URL and on the explicit local fixture; no public write fallback on hosted Preview. No pricing or client records are changed.

1. Run all CI checks and deploy only reviewed integration/awaed-unified-preview commit via the existing manually approved preview workflow.
2. Verify in a real hosted Preview browser that normal inquiry and save-before-WhatsApp succeed with the existing isolated service credential and rate limiter; use a clearly synthetic test and remove it afterward. Verify staff/admin/export and private noindex.
3. **Only after step 2 succeeds**, apply the SQL in preview-inquiry-cutover.sql to isolated Preview. Never apply it to production as part of this task.
4. Confirm no anon/authenticated INSERT grant (including inherited or column grants), service_role INSERT remains, direct Data API insertion is rejected, and the legitimate server submission still succeeds. Use rollback test transactions where possible. If a legitimate write fails, restore the previous grant immediately and investigate.

CSP: small enforced policy blocks objects, framing and external form targets, with broader report-only policy for observation. No external report collector is configured; browser console inspection is still required. HSTS is Preview-only for one day. Explicit indexing gate requires approved flag and exact official canonical origin. Sitemap remains accessible but is not advertised in blocked robots policy. Do not enable tracking or indexing on production during review.
