# AWAED — Hosted acceptance of d51719f

> **قرار التشغيل الأحدث — 13 ديسمبر 2026:** عوايد موقع مؤسسي لتسويق المشاريع التي تتولى الشركة تسويقها، دون تسجيل معلنين خارجيين أو نشر ذاتي للغير. الاستضافة السعودية ونفاذ والربط وترخيص المنصة مسار مستقبلي وفق قرار المالك، مع بقاء حسم التصنيف والالتزامات النظامية الحالية شرطًا مستقلًا. لا إعفاء مفترض، وتبقى تراخيص النشاط والإعلان وحماية البيانات وفق انطباقها. المرجع: [خارطة التشغيل والتطوير](corporate-operational-roadmap.md).


## Release and scope

- Tested source: `d51719fedf0c76c026f6df837f0ac7dd50ecf827`.
- GitHub Actions [49040215681](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/49040215681): completed, success, all six browser matrix jobs and deploy succeeded.
- Deploy log confirms Worker `awaed-real-estate-preview`, version `82d8c4ef-5914-4da4-97e9-7d2001d7dbc6`, 2026-12-12 23:42:28 UTC (13 December 02:42 Riyadh).
- The CI post-deploy route smoke completed successfully. The production branch readback remained `6079ab131e04c50ecd9f791e47eb5356728113ec`. No production deployment, database mutation, ad action, or purchase was performed.

## Availability

- [Bounded load](evidence/critical-prelaunch/d51719f-load.json): 45/45 expected responses, 15 each at concurrency 1, 2 and 3; no 500/503 or timeout. Maximum total times respectively 1021, 1193 and 726 ms.
- [Concurrent browser checks](evidence/critical-prelaunch/d51719f-concurrent.json): four mobile Chromium navigations, each with two concurrent read-only HTTP probes; all 4 navigations and 8 probes succeeded, no observed 5xx or Error 1102.
- This closes reproduction of the previously observed failure in these bounded scenarios, NOT a proof of unlimited traffic capacity or zero future errors. Live Cloudflare CPU-time metrics were not available through the local unauthenticated CLI, so do not declare the CPU root cause definitively eliminated. Monitor exceededCpu and 5xx before public promotion.

## Hosted customer journey and maps

- [Browser journey](evidence/critical-prelaunch/d51719f-browser.json): Chromium mobile Arabic, WebKit mobile Arabic, Chromium desktop English; homepage -> Doha -> plan -> select plot 1 via list -> details -> open inquiry form; campaign -> plan with allowed UTM. Three sessions passed without observed HTTP 5xx. Verified building configuration on both detail languages.
- [Map checks](evidence/critical-prelaunch/d51719f-maps.json): Doha map ready, 71 rendered numbers, default engineering, satellite toggle, zoom. Blocking OpenFreeMap still rendered 71 numbers. With WebGL unavailable, SVG exposed 71 plot buttons and keyboard selection opened the dialog.
- Riwa 1 and Riwa 2 loaded geographic engineering maps; satellite, zoom and feature details worked. Feature counts 316 and 447 include non-parcel features, not plot counts. Dhahban drawing and zoom/feature details worked. General masterplan showed four projects, Bashayer absent. No geometry or inventory changed.
- Browser tests blocked all non-GET/HEAD traffic and known analytics/Supabase browser endpoints. No forms submitted or customer records created. These tests do not repeat end-to-end persisted CRM or ad event reception; CI uses isolated local services. WebKit is a simulator, not a physical iPhone.

## Laboratory performance

[Raw samples](evidence/critical-prelaunch/d51719f-performance.json): three samples for each route; Pixel 7 simulation, latency 150 ms, 200000 bytes/s download, 93750 bytes/s upload, 4x CPU slowdown, 3 s observation after load; fresh contexts. Browser network interception blocks writes/known tracking/Supabase endpoints, hence not strictly comparable to earlier unrestricted measurements. No field Web Vitals claims.

| Route | Median LCP (ms) | Range (ms) | Max CLS |
|---|---:|---:|---:|
| /ar | 1896 | 1876–1908 | 0.000957 |
| /doha | 2276 | 2212–2300 | 0.001147 |
| /doha_pdf | 1620 | 1576–1712 | 0.003851 |

All nine samples returned 200, no horizontal overflow; all three medians met the laboratory target of 2500 ms. No new code changes or deployment were necessary in this validation session.

## Decision

Technical internal acceptance: CONDITIONAL GO on this deployed Preview; the previous bounded availability test now passes. Commercial/official release: NO-GO until the existing external compliance and operational gates are independently accepted. These include signed plan/classification and advertising/platform licences, Saudi hosting/data residency, Nafath/authority integration, physical iPhone and in-app tests, sales-role acceptance, restoration exercise, actual ad/GA QA platform readback, and live CPU telemetry/monitoring. PDF remains private pending approval. Do not promote the Preview database or its plot statuses to production.

## تحديث القبول التشغيلي

تكررت 503 في الفحص الموسع بعد نجاح الحمل المحدود. لا تُعتبر نتائج الاختبارات السابقة ضمانًا لاستقرار الخدمة. فجوة الترحيلات الخمسة مؤكدة بالقراءة فقط.
