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

## Tracking permissions follow-up

New GTM read access confirmed. The QA workspace contains 13 tags and seven triggers, including a separate Google destination, but the published QA JavaScript lacks that destination literal and the isolated browser test recorded zero Google collection requests. Official workspace contains two duplicate initialization Google configurations plus the intended consent-gated configuration, and no TikTok tag; published production script likewise has no TikTok literal/loader. These are release-review findings, not authorization to edit/publish. Existing official GA4 aggregate reports contain page_view, generate_lead and whatsapp_click; advertising reports returned no rows for the approved Snapchat advertiser and TikTok account. Google Ads and QA GA4 reporting access still missing. No production events sent or configuration changes. See [evidence](evidence/critical-prelaunch/tracking-permission-review.json). Verify reviewed QA publication and isolated provider receipts before spending; request separate approval before modifying official GTM. Prior build gates remain valid.

## Tracking fix follow-up

QA GTM workspace 4 was reviewed (13 tags, seven triggers); create_version rejected it with workspace errors. No new version was created or published. Connector exposes no compiler error detail, quick_preview or live version read endpoint; inspect validation details in GTM UI before editing, do not guess or remove isolation. Direct Google QA-only diagnostic intentionally bypassed GTM and returned two HTTP 204 page_view responses to the separate QA destination; duplicate diagnostic requests recorded, no DebugView proof, not a GTM fix. No vendor-issued Snap/TikTok test session available; no synthetic events sent to those platforms. TikTok event source lookup returned no rows, official pixel ID unverified. [Production review proposal](tracking-production-review.json) identifies duplicate Google tags, retained configuration, consent and TikTok mappings without any live modification. [Result](evidence/critical-prelaunch/tracking-fix-result.json). Paid conversion tracking acceptance remains NO-GO. No official GTM changes, production deploy, campaign, budget or customer modifications, no additional costs.

## Consolidated tracking changes and cross-conversation status

Reconciled candidate with official consent and exact Snap CSP updates from 59c1bd2, 810b667, 79ff978. Existing isolated QA choice, footer privacy controls and campaign attribution retained. Two targeted tests passed. QA public GTM script now contains separate Google, Snap and TikTok IDs; official GTM script contains new Snap and TikTok IDs, and duplicate Google tags are paused in current workspace. Live /doha diagnostic with intercepted collection verified analytics-only no ad SDK and combined consent both initializers; exact Snap config script HTTP 200 and Snap collection requests attempted. No test conversion sent into production. TikTok downstream module deliberately blocked by test. Cloudflare Insights beacon CSP warning observed. Prior other conversation reported GA4 and TikTok reception, but new Snap receipt remains unverified. Do not blindly merge domain proof changes or campaign creative assets. No production publish in this task. [Evidence](evidence/critical-prelaunch/consolidated-tracking-status.json).

## Final tracking verification from caf349c

Local TypeScript check exit 0. Isolated candidate build dispatched as run 49065319975, queued at observation. Published QA GTM Google test produced zero collection requests. A separate blocked-collection diagnostic captured enforced CSP eval violations; custom JS gate variable 27 is a likely cause, not an excuse to relax CSP. Replace it with a CSP-compatible explicit gate preserving session, origin, consent and destination isolation, then validate. Official Snap SDK/config loaded and collection attempts were intercepted in the prior read-only run; this is not proof of ingestion. Authenticated Events Manager remains unavailable from this session; Windsor does not expose pixel diagnostic fields. Prior TikTok receipt retained as reported, no new vendor receipt claimed. No production or campaign changes. [Evidence](evidence/critical-prelaunch/final-tracking-verification-caf349c.json).

## QA version 5 and release gate

Published isolated QA GTM version 5 with native URL variable 27 and exact clean harness blocker 21, retaining first-party opt-in/session checks and all GA consent conditions. No CSP change. Actual QA collection returned HTTP 204 for page_view, user_engagement and generate_lead; zero eval violations. Unapproved clean session loaded no GTM and invalid query returned 404. Consent revoked successfully. DebugView and individual contact-event receipts not proven. Official Snap Events Manager remains inaccessible; no new official pixel receipt established. Candidate CI 49065319975 passed source and Worker build; runtime smoke was in progress at observation. Production branch unchanged. [Evidence](evidence/critical-prelaunch/final-release-gate-qa-v5.json).

CI follow-up: run 49065319975 completed successfully at caf349c, including source guards, Worker build and isolated runtime smoke. The later commits are evidence/documentation only. Official Snap receipt remains outstanding. No deployment performed.
