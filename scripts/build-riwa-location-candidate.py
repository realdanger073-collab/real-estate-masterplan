"""Generate a reference-only WGS84/UTM 37N placement for the Riwa CAD drawings.

Run from repository root: python scripts/build-riwa-location-candidate.py
Requires pyproj. This does not establish the source CRS or alter source geometry.
"""
import json
import math
from pathlib import Path
from pyproj import Geod, Transformer

root = Path(__file__).resolve().parents[1] / "data"
drawings = json.loads((root / "riwa-cad-drawings.json").read_text(encoding="utf8"))
audit = json.loads((root / "riwa-cad-validation.json").read_text(encoding="utf8"))
forward = Transformer.from_crs(32637, 4326, always_xy=True)
inverse = Transformer.from_crs(4326, 32637, always_xy=True)
geod = Geod(ellps="WGS84")
output = {}
for key, plan in drawings.items():
    tr = audit[key]["transform"]
    w, h = plan["view"]

    def source_xy(x, y):
        return (tr["min_x"] + (x - tr["pad"]) / tr["scale"],
                tr["max_y"] - (y - tr["pad"]) / tr["scale"])

    def exact(x, y):
        return forward.transform(*source_xy(x, y))

    corners = [exact(0, 0), exact(w, 0), exact(w, h), exact(0, h)]
    worst = roundtrip = 0
    for r in plan["regions"]:
        for x, y in [r["anchor"], *r.get("vertices", [])]:
            u, v = x / w, y / h
            weights = [(1-u)*(1-v), u*(1-v), u*v, (1-u)*v]
            est = [sum(c[i]*s for c,s in zip(corners,weights)) for i in (0,1)]
            true = exact(x, y)
            worst = max(worst, geod.inv(*est,*true)[2])
            roundtrip = max(roundtrip, math.dist(inverse.transform(*true), source_xy(x,y)))
    assert worst < 0.1 and roundtrip < 0.00001
    output[key] = {
        "center": exact(w/2,h/2), "corners": corners,
        "assumedEpsg": 32637, "maxInterpolationErrorM": worst,
        "roundtripErrorM": roundtrip, "status": "unconfirmed-reference",
    }
(root / "riwa-cad-location-candidate.json").write_text(
    json.dumps(output, indent=2) + "\n", encoding="utf8", newline="\n")
