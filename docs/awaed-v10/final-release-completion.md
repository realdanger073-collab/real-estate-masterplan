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
