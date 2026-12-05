import { gisFacilities, styleForFacility, toPlanPixel } from "@/lib/doha-gis";

export function DohaRoadLayout({ ar }: { ar: boolean }) {
  const roads = "M395 1474 L219 1497 Q173 1494 178 1450 L581 366 Q595 321 646 310 L1251 179 M367 942 Q387 904 450 889 L1367 741 M463 683 Q494 623 574 603 L1065 522 M1019 234 L1139 728 Q1150 770 1210 764";
  return (
    <g aria-hidden="true" pointerEvents="none">
      <rect width="1600" height="1558" fill="#F5F0E4" />
      <path d="M1311 36 L1483 832" stroke="#B49B62" strokeWidth="147" />
      <path d="M1311 36 L1483 832" stroke="#FFFFFF" strokeWidth="125" />
      <path d="M1311 36 L1483 832" stroke="#91B78B" strokeWidth="17" />
      <path d={roads} fill="none" stroke="#B49B62" strokeWidth="47" strokeLinecap="round" strokeLinejoin="round" />
      <path d={roads} fill="none" stroke="#FFFFFF" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
      <path d={roads} fill="none" stroke="#C9B98E" strokeWidth="2.5" strokeDasharray="10 11" strokeLinecap="round" />
      <circle cx="395" cy="1474" r="15" fill="#91B78B" />
      <DohaFacilityLayout ar={ar} />
    </g>
  );
}

export function DohaFacilityLayout({ ar }: { ar: boolean }) {
  return <g aria-hidden="true" pointerEvents="none">
      {gisFacilities.map(feature => {
        const style = styleForFacility(feature);
        const [x,y] = toPlanPixel(feature.properties.label);
        return <g key={feature.id}>
          <polygon points={feature.geometry.coordinates[0].map(toPlanPixel).map(p => p.join(",")).join(" ")} fill={style.color} stroke="#658C9D" strokeWidth="1" />
          <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="19" fontWeight="700" fill="#FFFFFF" stroke="#53675D" strokeWidth="1" paintOrder="stroke">{ar ? style.ar : style.en}</text>
        </g>;
      })}
  </g>;
}
