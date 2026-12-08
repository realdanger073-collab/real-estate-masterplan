# Government geospatial and imagery source review — 2026-12-08

## Government access
- Ministry urban maps service: https://momah.gov.sa/ar/e-services/urban-maps — official service description says free interactive query of streets, parcels and services. National portal: https://my.gov.sa/ar/services/22835.
- https://balady.gov.sa/ar/node/11430 returned HTTP 200 from the authorized laptop but is titled Urban Maps requirements, not a parcel-query result.
- https://rega.gov.sa/rega-services/platforms/geospatial-real-estate-portal/ returned HTTP 200, service description only; no parcel-specific query result retrieved.
- https://services.jeddah.gov.sa/ returned HTTP 200 and redirected to Jeddah municipality home page. https://eservices.rer.sa/ returned HTTP 200. No matching official parcel geometry export obtained. Do not treat these successful page loads as data validation, nor copy restricted maps without permission. No credentials or private data accessed.
- Existing source records (not independently government verified): Doha 722: 63 plots on recorded 20 m width, 8 on 50 m; Riwa 742: 220 on 20 m, 55 on 32 m, 3 on 52 m; Riwa 743: 316 on 20 m, 62 on 32 m, 26 on 52 m. These count parcels with source street-width attributes, not streets. Retain source KML facilities, screened optional CAD sidewalks, and owner-confirmed Riwa coordinate placement without claiming cadastral certification. No alteration of geometry or availability.

## Riwa imagery
Earth Search public STAC catalog (https://earth-search.aws.element84.com/v1), Sentinel-2 L2A true-color COG scene S2B_37QEE_20261126_1_L2A captured 2026-11-26 08:03:55 UTC. Public AWS Open Data: https://registry.opendata.aws/sentinel-2-l2a-cogs/; Sentinel data license: https://cds.climate.copernicus.eu/licences/ec-sentinel. Only open Sentinel scene data used, not Google map imagery or portal screenshots. Anonymous HTTPS range reads, no AWS account or paid service. Rasterio installed in isolated temporary Python target, not project dependencies.

Full bbox 39.091,21.832,39.114,21.846 (WGS84) covers both Riwa drawing frames. Source EPSG:32637 resolution 10 m, 3 bands; bilinear reproject to WGS84 240x156 and encode WebP. Valid pixel fraction 1.0, scene cloud coverage 0.0107 percent (whole scene metadata, not an on-site cloud survey). Checksum and coordinates in riwa-sentinel-20261126.json. Image 15,792 bytes; default remains engineering, fetch image on user toggle. Credit retained. This contextual imagery is not suitable to determine individual cadastral boundaries or curb widths. Dhahban remains separate architectural and georeferenced site maps; no invented alignment. No government-origin geometry was imported.

Local TypeScript passed, 60 data/worker tests passed, six browser tests passed across desktop/mobile/tablet with actual image HTTP response and return to engineering. Deploy only the exact approved commit to isolated Preview; verify live after the queued earlier deployment. Production untouched.
