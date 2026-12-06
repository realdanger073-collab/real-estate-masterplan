# Doha Hills residential pricing approval — 2026-12-06

سعر المتر النهائي المعتمد من المستخدم في محادثة مشروع عوايد بتاريخ 6 ديسمبر 2026. لا يعني اعتماد سعر المتر اعتماد المساحات أو إقرار إجمالي بيع نهائي.

| الفئة | القطع | العدد | سعر المتر (ر.س) | القيمة التقديرية الواردة (ر.س) |
| --- | --- | ---: | ---: | ---: |
| الأولى | 18–25، 69–71 | 11 | 2,800 | 30,856,644 |
| الثانية | 10–17 | 8 | 3,000 | 17,460,000 |
| الثالثة | 38–46 | 9 | 3,200 | 18,955,488 |
| الرابعة | 1–9، 26–37، 47–68 | 43 | 3,500 | 111,755,298 |
| الإجمالي | | 71 | | 179,027,430 |

صافي المساحة السكنية الوارد: 54,693.902 م². السيولة المستهدفة من الفئات الثلاث الأولى: 67,272,132 ر.س. التجاري والمدرسة والمسجد والحدائق والشوارع خارج الحسبة بالكامل. القيم تقديرية وتراجع المساحات والإجماليات قبل البيع النهائي.

## Reconciliation (internal only)
- All 71 existing reference rows and their assigned rates match the approved ranges exactly. Existing historical pricing record has the same reported totals and rates; its original source and pending final review status remain intact, with separate explicit rate approval.
- Rounded reference areas (data/doha-residential-plan.json) sum to 54,693.90 m². The fourth tier calculates 111,755,280 SAR rather than the reported 111,755,298 SAR (18 SAR difference); total calculates 179,027,412 SAR. First three tiers match exactly.
- GIS source areas (data/doha-gis-722.json, residential only) sum to 54,693.902214 m², and their estimated aggregate at the approved rates is 179,027,414.6752 SAR before final monetary rounding. These are source geometry areas, not certified title areas. Do not adjust any plot to force totals to match.
- Preserve the user-reported totals as estimates; before sale or quote, reconcile the title-deed area and approved rate with the commercial inventory. No change to sale statuses, plot areas, discounts, fees, published prices, database, or production. No deployment. The current preview data reader can prefer stored database prices; this approval does not verify or overwrite those prices. Codex must preserve this schedule during engineering integration.

## Read-only preview database check
On 6 December, the connected Awaed Preview project was queried using SELECT only, restricted to published, non-demo Doha Hills records. All 71 plot numbers were unique and matched their approved tier; all stored prices matched area × rate to the halala, zero mismatches. Stored totals per tier: 30,856,644; 17,460,000; 18,955,488; 111,755,280 SAR; total 179,027,412 SAR, area 54,693.90 m². The reported fourth-tier estimate remains 111,755,298 SAR, 18 SAR above rounded individual records. No changes to either database; production prices were not queried. Focused content validation 47658492002 succeeded.
