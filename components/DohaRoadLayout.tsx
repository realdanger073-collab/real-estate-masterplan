export function DohaRoadLayout({ ar }: { ar: boolean }) {
  const roads = "M395 1474 L219 1497 Q173 1494 178 1450 L581 366 Q595 321 646 310 L1251 179 M367 942 Q387 904 450 889 L1367 741 M463 683 Q494 623 574 603 L1065 522 M1019 234 L1139 728 Q1150 770 1210 764";
  return (
    <g aria-hidden="true" pointerEvents="none">
      <rect width="1600" height="1558" fill="#F3F6F5" />
      <path d="M1311 36 L1483 832" stroke="#D6DFE3" strokeWidth="147" />
      <path d="M1311 36 L1483 832" stroke="#FFFFFF" strokeWidth="125" />
      <path d="M1311 36 L1483 832" stroke="#91B78B" strokeWidth="17" />
      <path d={roads} fill="none" stroke="#D6DFE3" strokeWidth="47" strokeLinecap="round" strokeLinejoin="round" />
      <path d={roads} fill="none" stroke="#FFFFFF" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
      <path d={roads} fill="none" stroke="#B1BFC6" strokeWidth="2.5" strokeDasharray="10 11" />
      <circle cx="395" cy="1474" r="15" fill="#91B78B" />
      <path d="M541 568 L580 467 L750 430 L743 330 L904 293 L946 511 L556 579 Z" fill="#BBD5AF" />
      <path d="M587 456 L625 353 L734 329 L751 426 Z" fill="#E7C8DB" />
      <path d="M909 293 L999 272 L1048 485 L951 505 Z" fill="#B9CFDF" />
      <text x="807" y="465" textAnchor="middle" fontSize="26" fontWeight="700" fill="#214B38">{ar ? "المرافق" : "Amenities"}</text>
    </g>
  );
}
