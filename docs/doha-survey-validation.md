# Doha survey validation — preliminary

Local checks: residential inventory contains 71 unique IDs (1–71), matching all 71 CAD plot keys. Sum of residential inventory areas: 54693.90 m². Owner approved retaining plot 25 at 918.69 m² despite earlier approximate municipal reference 918 m².

Candidate transcription of seven survey points (easting, northing), pending independent rereading of scan:

```
514062.2089 2414542.9017
514204.4989 2414919.5817
514425.5872 2414969.6713
514479.4515 2414724.1304
514199.9989 2414673.6367
514182.5389 2414527.2017
514072.8289 2414511.4367
```

Shoelace area 90150.77925482097 m². Candidate EPSG:32637 transformation using pyproj 3.8.0 yields approximate bounds longitude 39.136077–39.140116, latitude 21.834469–21.838606. This is displaced relative to existing approximate municipal control points. CRS/datum and point transcription are not independently confirmed. Do not substitute these coordinates into live map or mark surveyApproved true. Confirm original survey datum, match corresponding boundary vertices, compute residuals, and compare individual parcel geometry before changing runtime files. Preserve approved map design and owner-approved plot 25 area. No production changes.
