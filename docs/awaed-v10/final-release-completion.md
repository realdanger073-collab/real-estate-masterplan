# Awaed final release completion - production candidate

Base cfecc62. New isolated branch integration/awaed-production-candidate-20261213. No production deployment or data modification.

## Actual work
- Restored guarded production workflow on the candidate only; production-specific default OpenNext build, no duplicate preview job, explicit QA flags off, manual approval/SHA/production-branch restrictions, retained 71-plot inventory verification. Three new release-guard tests passed.
- Local Windows OpenNext build: Next.js compiled successfully and completed type checking; server bundling failed with native sharp .node loader errors under Node 26 / Windows shared dependency tree. Do not mark full build successful. A separate Linux-only standard public-repository CI workflow is included, no secrets or deployment steps; result must be checked.
- Synthetic PGlite 0.6.3 physical backup/restore: all five exact migrations applied; eight post-restore assertions passed, 4,533,245-byte backup; schema, audit, MFA/RLS and synthetic inventory preserved. Actual Supabase backup retention/restore not exercised or changed.
- Three sequential restricted cold document-cache-bypass homepage samples 2748/2340/2420 ms LCP; median 2420, TTFB 841/836/840 ms. One exceeds 2500 ms. Prior 8520 ms outlier retained, no app runtime change, no causal proof of a cold-load fix.
- Public QA GTM script read-only HTTP 200; known QA Snapchat and TikTok identifiers present, known production GA4 and Snapchat literals not seen. This is not proof of destinations or receipt. Browser connector requires originating browser context; connected GA4 account is production, no connected QA property or GTM account. No provider event fired. Actual isolated Google/Snap/TikTok receipt remains blocked.
- Cloudflare main production, preview and independent campaign Worker versions recorded; official /doha_pdf* route remains separate. Do not blindly overwrite that Worker.

## Evidence
- [Cold samples](evidence/critical-prelaunch/completion-cold.json)
- [Restore](evidence/critical-prelaunch/completion-restore.json)
- [GTM inspection](evidence/critical-prelaunch/completion-gtm-inspect.json)
- [Rollback baseline](evidence/critical-prelaunch/completion-production-baseline.json)

## Release gates
Linux production-target build and integration smoke, actual isolated vendor receipt, licensed content/current compliance classification and operational/physical device acceptance, verify actual backup retention/restore plan, production migration approval. Corporate scope and future Saudi hosting/Nafath/integration roadmap unchanged. No production approval implied. Do not deploy, merge to production, migrate, modify customers/plot status/campaigns or purchase services.

## Release gate closure follow-up (2026-12-13)

- Linux build run 49051668288 on f1b1405 completed successfully. 149 tests passed; OpenNext Worker saved and build complete. No deployment. [Evidence](evidence/critical-prelaunch/gate-linux-build.json).
- Locally built Next.js running on loopback with synthetic invalid database endpoint: 9/9 read-only security and indexing checks passed, exit 0. [Evidence](evidence/critical-prelaunch/gate-local-production.json). Not a proof of live inventory or actual Cloudflare runtime. Added reusable loopback-only smoke script and separate local Wrangler runtime step to existing candidate CI; its new run must be verified.
- Actual production Supabase organization Free; healthy PG17, backup inventory not exposed by connector. No verified current production backup. [Evidence](evidence/critical-prelaunch/gate-backup-status.json). Updated private backup runbook; no production data read or export created.
- Browser connector still requires originating browser context; connector inventory still lacks isolated GA4 property and GTM account. Test Events UI not accessible. Prior QA harness/identifier evidence remains valid but receipt unverified. No real event sent. No campaign or account changes.
- Remaining: new Worker runtime result, verifiable private production backup and migration approval, isolated provider receipt, current compliance evidence and real device/sales acceptance. No production authorization implied.

## Final narrow gate follow-up

Run 49052264660 completed successfully: 149 tests and 9 local Worker runtime checks, no deployment. Existing successful gates were not rerun. Owner selected Supabase Free and existing Workers Paid only. Added manual encryption/verification/recovery utility and six unit tests; six passed plus eight synthetic CLI checks. No actual customer export or production restore. See [evidence](evidence/critical-prelaunch/gate-worker-and-encrypted-backup.json) and [manual backup runbook](../database-backup-restore.md).

Remaining launch gates: actual isolated Google/Snap/TikTok receipt (owner logged-in test dashboards / isolated GA4 property required; no events sent to production); verified private current production export and recovery readiness before migration; current licensing/privacy/operational acceptance and real-device check; explicit owner approval for reviewed migrations and production deployment. Do not repeat passed checks except final scoped post-deploy smoke. No additional features or subscription changes. No production mutation authorized.

## Launch-ready decision (narrow follow-up)

NO-GO pending external acceptance. Read-only production metadata confirms database size 12,990,131 bytes and 14 public tables. Created a private Windows backup directory under LOCALAPPDATA/Awaed/Backups with protected ACL inheritance and two access rules (current user and SYSTEM); no encrypted export exists yet. No data rows exported. Approved export tooling and direct database access are unavailable, WSL is not installed. The previously tested encryption utility remains ready. Supabase Free retained per owner; see https://supabase.com/docs/guides/platform/backups . Browser connector cannot reach the originating authenticated browser from this session; the laptop UI Automation window was unavailable. Do not send conversion events into live accounts or infer receipt from script download. Require isolated vendor receipts, actual verified private production export, current license/privacy and operational sign-off, then explicit migration/release approval. No further code development or re-running successful gates is needed for this narrow follow-up. Evidence: [launch-ready-gates.json](evidence/critical-prelaunch/launch-ready-gates.json). No production modification or added costs.
