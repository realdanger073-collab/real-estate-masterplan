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
