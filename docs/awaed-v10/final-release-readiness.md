# AWAED — Release readiness follow-up (13 December 2026)

## Decision
Corporate website scope approved as recorded in [corporate operational roadmap](corporate-operational-roadmap.md). Future Saudi hosting, Nafath, government integration and platform licensing are not development tasks for this release; legal applicability and current activity/advertisement licences and PDPL remain independent acceptance gates. No assumption of exemption.

## Evidence
- Candidate in service before this round: d51719f, Worker version 82d8c4ef-5914-4da4-97e9-7d2001d7dbc6, CI 49040215681.
- [Isolated migrations](evidence/critical-prelaunch/release-migration-isolation.json): five SQL migrations applied in an in-memory PGlite 0.6.3 fixture, 14 assertions passed, synthetic auth roles/users/functions only. This is not a clone of the entire production schema and does not certify a production migration.
- [CPU telemetry](evidence/critical-prelaunch/release-cpu-telemetry.json): 35 exceededCpu outcomes (34 HTTP 503 and one no recorded HTTP response), all MRS; 34 failures at 10ms CPU, successful executions up to 486ms. Cloudflare documents 10ms free-tier budget and rollover; account subscription and configured limit remain unverified. Do not change billing or CPU settings without authorization. The query's requested end extends past the collection time; results include only observed logs, not future data.
- [Drained route smoke](evidence/critical-prelaunch/release-drained-smoke.txt): 55 PASS, exit 0. Fixed the test harness to consume the entire response body before advancing, with no retries or error masking. This tests the existing deployed candidate; it is not a runtime CPU fix.
- Local source tests: 146 passed, zero failed/skipped, exit 0; TypeScript exit 0. No new runtime changes, build deployment or full browser matrix rerun in this session.
- Repaired corrupted Arabic notices introduced in the previous documentation commit, preserving historical evidence and the corporate model decision.

## Remaining gates
- Platform CPU entitlement/limit and regional behavior: verify existing account plan/limits with account owner or Cloudflare support, obtain explanation of observed 10ms terminations, then repeat full route and bounded browser concurrency with telemetry. Avoid purchasing, changing plan, broad caching of private/dynamic pages, or raising limits without authorization. If current entitlement is genuinely 10ms, assess architecture changes or a separately approved plan; a passing smoke test does not establish sustainable capacity.
- Prepare a reviewed production-specific migration procedure against the actual production baseline, with backup/restore rehearsal and explicit authorization. No production migrations or data copies performed.
- Current licences, classification, approved content and privacy/data-transfer obligations; real iPhone and in-app acceptance, actual sales team acceptance, restore exercise, isolated provider event receipt. Existing historical browser/map/performance evidence remains linked in the hosted acceptance report.
- Preserve production workflow, independent campaign Worker and production settings; no merge or deployment to production until explicitly approved.

Official release remains NO-GO / technically incomplete despite new passing smoke and local migration tests. No production changes, customer/plot edits, ad actions, new paid services or plan changes.

## Workers Paid follow-up (2026-12-13)

Owner confirmed plan upgrade. Post-upgrade 55/55 route checks and 45/45 bounded load passed; 98 logged successful executions, no exceededCpu observed in the query window. See [adoption evidence and constraints](workers-paid-adoption.md). Not a production release authorization.
