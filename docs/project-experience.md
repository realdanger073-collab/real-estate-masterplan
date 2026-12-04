# Awaed project experience

References selected by owner: https://sadan.jadan.sa (project pages), https://alpoincian.com/ (interactive map). These are inspiration, not copied assets or verified visual audits. Use installed UI/UX Pro Max 2.15.0; confirm discovery in Codex.

## Scope
/doha, /riwa1, /riwa2. Shared bilingual RTL/LTR design system, distinct project media. Preserve approved Awaed identity and Doha map geometry, colors and controls. No production deployment or database changes.

## Implementation sequence
1. Integrate after local visual-refinement commit 167e2ca is pushed and reviewed; do not overwrite its work. Inspect existing project routes and shared components before editing.
2. Shared responsive project navigation, hero with poster and optional video, reduced-motion fallback, project facts, facilities, interactive inventory, location, gallery, brochure and purchase-interest CTA. Use approved assets only; no invented facts.
3. Map: pan/pinch/zoom, keyboard access, selected parcel details, search by number, filters by verified area/price/status, reset and fullscreen. Mobile bottom sheet must not obscure map controls. Preserve existing Doha behavior. Riwa geometry requires validated CAD/CRS and parcel identifiers; no fake map or available inventory.
4. Data: Riwa 1 brochure preliminary 236 residential + 42 commercial, plan 742; Riwa 2 preliminary 374 residential + 30 commercial, plan 743. Verify visually and against CAD before publication. Doha municipal survey PDF is a scanned image; use for engineering comparison, not design. Do not expose ownership documents or personal identifiers. Unknown price/status must be explicitly unknown, not zero or available.
5. Test 9 viewport sizes, Arabic/English, keyboard, touch, map selection, filtering and successful/failed interest submission. No regression to admin or invitations. Measure Lighthouse under repeatable conditions; target performance >=90, accessibility >=95, report actual results and limitations. Use optimized responsive images, lazy video, avoid loading map before needed. Review screenshots before preview approval.

## Handoff
This specification branch contains no runtime changes. Merge or cherry-pick documentation only after checking local Codex work. Do not deploy or merge production without explicit approval.
