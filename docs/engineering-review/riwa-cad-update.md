# Riwa CAD preview update — 2026-12-07

Source archive: Rewa CSV+Kml.rar, SHA-256 4a619bca08288370b146346ac448db8908acd7b490eda74884739edece33e0ca.

- 682 unique source parcel identities, joined by plot number, block and source area; verified KML attributes against CSV. Two KML polygon exports have a maximum boundary separation of 0.000121 source coordinate units (not bit-identical). The numbered parcel KML is used for drawing.
- Eastern group (278 contiguous plot numbers, 29 blocks) assigned to Riwa 1; western group (404 contiguous plot numbers, 37 blocks) assigned to Riwa 2. This assignment is inferred and should be confirmed by the surveyor.
- All vertices undergo only a uniform local XY transform (translation, scale, Y reversal) documented in data/riwa-cad-validation.json. Coordinates are projected values, not longitude/latitude; CRS is unconfirmed. No geographic placement of parcel boundaries.
- Source areas are displayed as provided. Maximum absolute polygon-vs-CSV area differences: 0.978 m2 (Riwa 1), 0.826 m2 (Riwa 2). Riwa 2 parcels 339 and 340 overlap by 0.872242 m2; retain both source rings. Other overlaps are listed in the validation JSON.
- 837 source frontage measurements and 3,574 corner records reconcile with both projects. Street widths (20, 32, 52 m) are parcel attributes; the archive does not establish separate street centerlines. Block markers represent groups of parcels; block displayed area is a sum of parcel areas rather than a surveyed block boundary.
- The brochure is a separate reference drawing; do not register interest from that layer. CAD interest records use the existing project-scoped customer request, with plot/block text in notes and no synthetic database IDs. No sale price or valuation is imported.
- Preview-only guard: isAwaedPreview(). Production is not deployed.

Regeneration: extract the original RAR and run the build script with the source folder and output folder. Python 3 and Shapely 2.x required. Inspect the report and rerun unit/browser tests before changing the preview release.

## Trial geographic placement

WGS84 / UTM zone 37N (EPSG:32637) is a candidate, not an established source CRS. XML metadata has no datum or EPSG definition. Zone 38N would place the projects outside Jeddah; older datums can shift location. Riwa 1 candidate center 39.105754972, 21.839893341; Riwa 2 candidate center 39.097416158, 21.839128694 (longitude, latitude). Bilinear placement vs direct PyProj transformation at every parcel vertex and label anchor: maximum differences 0.00905 m and 0.00484 m respectively; numeric round-trip < 0.00001 m. These quantify computational precision only. The SVG CAD view remains default. Optional MapLibre reference view and overview pins are marked estimated; no production or cadastral data is altered.

## December 7 additional source review

The new Rewa archive SHA256 c255a284104b9dbcee36eace9cf7f83c2d855241cbe2947fbc048d3de481c770 contains 15 named source facility polygons (9 east/Riwa 1, 6 west/Riwa 2); assignment by nearest parcel cluster, provisional. The display-only rings were simplified by 1 mm and rounded to 1 mm, with measured maximum boundary difference 0.001344 m against the original source. The full source polygons and geographic candidate GeoJSON were separately delivered. Exclude div, HATCH and BLOCKS from the interactive layer; retain unspecified Services without guessing their use. No parcel overlaps with the 15 facilities. Expanded drawing frame preserves original parcel geometry; geographic placement remains unconfirmed. The Rahile archive SHA256 5ba16b7c2816682d3a25e62b5f7ef7b745b4a6af2cea42fbb8cb9bcb7fa466eb matches all 71 Doha plots (8 blocks), with maximum boundary difference 0.000120 m. Added source width and frontage fields without modifying existing financial data. Road widths are attributes, not independently surveyed road centerlines. No new external boundary was inferred.\n