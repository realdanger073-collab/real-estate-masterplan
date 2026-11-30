# Doha Hills pricing integration

Source: docs/data/doha-hills-preliminary-pricing.json. Owner-side instruction: retain reported aggregate values despite the SAR 11 rounding discrepancy; this does not approve final individual sale prices.

- Project construction status: under_construction; completion percentage and date unknown.
- Import staging only: 71 residential plot numbers, four price tiers (2800, 3000, 3200, 3500 SAR/m²). 28 known individual areas, 43 unknown. Never substitute zero for missing area or assume availability. Do not import incomplete rows into existing required-field schema without an explicit reviewed migration or staging mechanism.
- Calculate individual estimated price using verified area × tier rate, with decimal arithmetic. Preserve reported aggregate estimate SAR 179027430 and discounted-tier target SAR 67272132 as separate internal reference values, not actual revenue.
- Admin UI: tier filters, estimated totals, missing-data indicators, owner-approved discount workflow with audit history; no public exposure of internal liquidity targets.
- Exclude commercial and service land, mosque, school, parks and roads. Public listing requires verified deed area, sale status, applicable advertising documentation and explicit publication approval.
- Test exact plot coverage 1–71, tier counts 11/8/9/43, known-area calculations, null handling, discount authorization, demo exclusion and public visibility. Do not change production, deploy, or merge main. No database writes authorized by this document.
