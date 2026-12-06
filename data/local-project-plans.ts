type Bilingual = readonly [string, string];

export type PlanRegion = {
  id?: string;
  points: string;
  label: Bilingual;
  anchor: [number, number];
  kind: "boundary" | "facility" | "shop" | "parking" | "access" | "component" | "block" | "plot";
  source?: Bilingual;
  symbol?: "mosque" | "school" | "health";
  description?: Bilingual;
  number?: string;
  areaM2?: number;
  dimensions?: Bilingual;
};

export type PlanDrawing = {
  view: [number, number];
  source: Bilingual;
  notice: Bilingual;
  regions: PlanRegion[];
  linework?: string[];
  roads?: { path: string; width: number; label?: Bilingual }[];
  referenceImage?: string;
};

export type LocalPlan = PlanDrawing & {
  reviewPosition?: [number, number];
  survey?: PlanDrawing;
};

const riwaNotice = [
  "مخطط مرجعي من لوحات المشروع. الألوان تميّز استخدامات الأرض، وتخضع الحدود والمساحات للمطابقة المساحية.",
  "Reference plan from the project sheets. Colors distinguish land uses. Outlines and areas are subject to survey reconciliation.",
] as const;

const road32 = ["شارع بعرض ٣٢ م وفق اللوحة", "32 m road on source drawing"] as const;
const road20 = ["شارع بعرض ٢٠ م وفق اللوحة", "20 m road on source drawing"] as const;

// Sheet coordinates traced from the reference panels listed in docs/engineering-review.
export const localProjectPlans: Record<string, LocalPlan> = {
  "riwa-1": {
    view: [1260, 745],
    source: ["بروشور رِواء 1 · المخطط 742 ج/س", "Riwa 1 brochure · Plan 742 J/S"],
    notice: riwaNotice,
    referenceImage: "/project-plans/riwa-1.webp",
    roads: [
      { path: "M97 61 L1246 260", width: 20, label: road32 },
      { path: "M110 689 L1245 302", width: 20, label: road32 },
      { path: "M110 689 Q163 661 155 492 L153 287 Q152 245 174 166 Q190 110 129 70", width: 18 },
      { path: "M682 235 L669 305 Q670 349 691 394 L724 476", width: 12, label: road20 },
      { path: "M686 228 L934 271", width: 11, label: road20 },
    ],
    regions: [
      { points: "181,98 1240,270 1240,290 158,664 177,604 154,492 154,329 164,243 181,164 172,126", label: ["نطاق رِواء 1", "Riwa 1 outline"], anchor: [459,292], kind: "boundary",
        description: ["تُقرأ أرقام القطع من تبويب اللوحة الأصلية. الرقم المرجعي للمخطط 742 ج/س.", "Individual plot numbers appear in the source sheet. The reference plan number is 742 J/S."] },
      { points: "169,351 227,364 319,346 356,323 396,325 421,344 528,334 612,315 642,312 665,357 636,370 614,351 531,359 423,378 399,399 352,400 336,380 177,406 163,401",
        label: ["ممر الحدائق الغربي", "West garden corridor"], anchor: [413,351], kind: "facility" },
      { points: "704,267 868,291 873,275 934,288 944,330 894,342 864,315 747,356 724,353 710,367 685,368 681,323 701,307",
        label: ["حدائق المنطقة الشرقية", "East gardens"], anchor: [753,313], kind: "facility" },
      { points: "997,229 1230,270 1238,286 1020,358 1007,333 1000,287", label: ["المركز التجاري C1", "Commercial center C1"], anchor: [1125,288],
        number: "C1", kind: "block", areaM2: 30633.8023, source: ["بوستر رِواء 1 الخلفي · المنطقة 1", "Riwa 1 reverse poster · Zone 1"] },
      { points: "360,245 406,253 401,286 355,277", label: ["المركز الصحي S11", "Health center S11"], anchor: [381,264], number: "S11", kind: "facility", symbol: "health", areaM2: 3200,
        source: ["بوستر رِواء 1 الخلفي · المنطقة 2", "Riwa 1 reverse poster · Zone 2"] },
      { points: "561,207 594,216 595,249 555,246", label: ["مسجد شمال المخطط", "North mosque"], anchor: [577,232], kind: "facility", symbol: "mosque" },
      { points: "347,427 400,425 404,461 354,467", label: ["مسجد غرب المخطط", "West mosque"], anchor: [376,447], kind: "facility", symbol: "mosque" },
      { points: "949,220 989,223 990,264 951,260", label: ["مسجد شرق المخطط", "East mosque"], anchor: [973,243], kind: "facility", symbol: "mosque" },
    ],
  },
  "riwa-2": {
    view: [760, 745],
    source: ["بروشور رِواء 2 · المخطط 743 ج/س", "Riwa 2 brochure · Plan 743 J/S"],
    notice: riwaNotice,
    referenceImage: "/project-plans/riwa-2.webp",
    roads: [
      { path: "M279 17 L726 92", width: 17, label: road32 },
      { path: "M279 17 L176 705", width: 17, label: road32 },
      { path: "M176 713 L722 523", width: 17, label: road32 },
      { path: "M673 86 Q638 104 628 165 Q615 249 615 332 Q611 431 647 517 Q664 541 716 525", width: 18, label: road32 },
      { path: "M296 326 L578 286", width: 11, label: road20 },
      { path: "M267 401 L578 359", width: 11, label: road20 },
    ],
    regions: [
      { points: "290,26 663,92 640,121 628,171 619,266 617,350 626,441 654,518 669,533 182,704", label: ["نطاق رِواء 2", "Riwa 2 outline"], anchor: [460,283],
        kind: "boundary", description: ["تُقرأ أرقام القطع من تبويب اللوحة الأصلية. الرقم المرجعي للمخطط 743 ج/س.", "Individual plot numbers appear in the source sheet. The reference plan number is 743 J/S."] },
      { points: "366,345 580,319 583,293 606,300 611,335 574,339 371,358",
        label: ["ممر الحدائق الأوسط", "Central garden corridor"], anchor: [475,337], kind: "facility" },
      { points: "432,182 473,185 473,222 429,216", label: ["المركز الصحي", "Health center"], anchor: [451,202], kind: "facility", symbol: "health" },
      { points: "421,218 453,221 450,250 417,254", label: ["مسجد شمالي", "North mosque"], anchor: [433,236], kind: "facility", symbol: "mosque" },
      { points: "322,333 353,330 363,353 345,371 324,370", label: ["مسجد الممر الأوسط", "Central corridor mosque"], anchor: [342,350], kind: "facility", symbol: "mosque" },
      { points: "449,465 471,462 477,493 453,503", label: ["مسجد جنوبي", "South mosque"], anchor: [462,481], kind: "facility", symbol: "mosque" },
      { points: "432,151 474,154 480,182 432,178", label: ["المدرسة الشمالية", "North school"], anchor: [453,169], kind: "facility", symbol: "school" },
      { points: "383,449 431,435 430,470 417,507 378,523", label: ["المدرسة الجنوبية", "South school"], anchor: [395,478], kind: "facility", symbol: "school" },
    ],
  },
  "al-bashayer": {
    view: [750, 755],
    source: ["العرض المعماري لمحطة أرامكو البشاير · توزيع الأنشطة", "Al Bashayer Aramco Station presentation · Activity layout"],
    notice: ["رسم مرجعي للواجهة التجارية في محطة أرامكو البشاير. الاستخدامات والأبعاد من العرض المعماري، وتُؤكَّد إتاحة التأجير مع فريق عوايد.",
      "Reference drawing of the retail wing at Al Bashayer Aramco Station. Uses and dimensions follow the presentation. Contact Awaed for lease availability."],
    regions: [
      { points: "47,71 644,71 644,710 514,710 514,218 169,218 115,180 48,135", label: ["الواجهة التجارية للمحطة", "Station retail wing"], anchor: [236,82], kind: "boundary" },
      { points: "185,94 490,94 490,205 185,205", label: ["سوبر ماركت ومخبز وخضروات", "Supermarket, bakery and produce"], anchor: [334,149], kind: "shop",
        description: ["١٠٫٥ × ٢٩ م على العرض", "10.5 × 29 m on the presentation"] },
      { points: "515,194 600,194 600,250 515,250", label: ["قطع غيار سيارات", "Auto parts"], anchor: [557,222], kind: "shop",
        description: ["٤ × ٨ م على العرض", "4 × 8 m on the presentation"] },
      { points: "515,251 600,251 600,360 515,360", label: ["كهرباء سيارات", "Auto electrical service"], anchor: [557,305], kind: "shop",
        description: ["٧٫٨ × ٨ م على العرض", "7.8 × 8 m on the presentation"] },
      { points: "515,361 600,361 600,472 515,472", label: ["ميكانيكا سيارات", "Auto mechanical service"], anchor: [557,416], kind: "shop",
        description: ["٧٫٨ × ٨ م على العرض", "7.8 × 8 m on the presentation"] },
      { points: "515,473 600,473 600,582 515,582", label: ["إصلاح الإطارات", "Tire service"], anchor: [557,526], kind: "shop",
        description: ["١٢ × ٨ م على العرض", "12 × 8 m on the presentation"] },
      { points: "515,583 600,583 600,694 515,694", label: ["مغسلة سيارات", "Car wash"], anchor: [557,637], kind: "shop",
        description: ["١٢ × ٨ م على العرض", "12 × 8 m on the presentation"] },
      { points: "172,218 492,218 492,273 172,273", label: ["مواقف أمام السوق", "Parking in front of supermarket"], anchor: [332,244], kind: "parking" },
      { points: "648,98 696,98 696,684 648,684", label: ["مواقف جانبية", "Side parking"], anchor: [672,389], kind: "parking" },
    ],
  },
  "al-bashayer-building": {
    view: [710, 500],
    source: ["مبنى البشائر · الدور الأرضي", "Al Bashayer Building · Ground floor"],
    notice: ["رسم مرجعي مستقل لمبنى البشائر.", "Independent reference drawing of Al Bashayer Building."],
    regions: [
      { points: "166,52 533,52 533,428 166,428", label: ["مبنى البشاير · الدور الأرضي", "Al Bashayer Building · Ground floor"], anchor: [345,150], kind: "boundary" },
      { points: "192,251 268,251 268,336 192,336", label: ["محل 1", "Shop 1"], anchor: [230,292], kind: "shop", number: "1" },
      { points: "269,251 343,251 343,336 269,336", label: ["محل 2", "Shop 2"], anchor: [306,292], kind: "shop", number: "2" },
      { points: "344,251 419,251 419,336 344,336", label: ["محل 3", "Shop 3"], anchor: [381,292], kind: "shop", number: "3" },
      { points: "420,251 496,251 496,336 420,336", label: ["محل 4", "Shop 4"], anchor: [458,292], kind: "shop", number: "4" },
      { points: "210,370 485,370 485,427 210,427", label: ["مواقف", "Parking"], anchor: [347,397], kind: "parking" },
    ],
  },
  dhahban: {
    view: [1010, 590],
    source: ["عرض محطة ذهبان · لوحة الموقع العام", "Dhahban Station presentation · Site layout"],
    notice: ["مخطط مرجعي لمحطة ذهبان. المشروع معروض للبيع بالكامل. حدود الرسم وعناصره تخضع للمطابقة المساحية.",
      "Reference drawing of Dhahban Station. The project is offered for sale as a whole. The layout and features are subject to survey reconciliation."],
    roads: [
      { path: "M91 265 Q67 401 194 499 Q321 554 572 532", width: 16, label: ["شارع خدمة بعرض ٢٥ م وفق اللوحة", "25 m service road on source drawing"] },
      { path: "M726 513 L904 245", width: 18, label: road32 },
    ],
    regions: [
      { points: "313,64 802,337 750,417 692,504 602,519 468,537 322,531 222,502 162,459 128,415 112,364 110,315 189,207",
        label: ["نطاق محطة ذهبان", "Dhahban Station outline"], anchor: [242,438], kind: "boundary", areaM2: 20420.14,
        source: ["القرار المساحي المرفق بعرض محطة ذهبان", "Survey record included in the Dhahban presentation"],
        description: ["مرجع موقع عام لمشروع يُباع بالكامل.", "Site reference for the sale of the entire project."] },
      { points: "331,217 421,261 392,329 362,381 329,400 252,353 249,325 277,271 310,225", label: ["مظلة الوقود", "Fuel canopy"], anchor: [334,309], kind: "component" },
      { points: "531,197 620,246 590,296 499,245", label: ["حديقة الموقع", "Site garden"], anchor: [560,241], kind: "facility" },
      { points: "470,294 648,395 626,421 455,323", label: ["مواقف وسط الموقع", "Central site parking"], anchor: [544,351], kind: "parking" },
      { points: "406,342 549,421 532,445 390,366", label: ["مواقف بمحاذاة المظلة", "Parking alongside the canopy"], anchor: [467,397], kind: "parking" },
      { points: "652,268 767,332 741,372 624,309", label: ["مبانٍ على الحد الشمالي", "Buildings on the north edge"], anchor: [694,320], kind: "component" },
      { points: "168,249 219,279 184,337 135,309", label: ["مبنى خدمات", "Service building"], anchor: [178,294], kind: "component" },
      { points: "711,419 754,438 721,493 679,508 637,461 666,460", label: ["المسطح الأخضر عند المدخل", "Landscaping by access"], anchor: [704,464], kind: "facility" },
    ],
  },
};

export function getLocalProjectPlan(key?: string) {
  return key && Object.hasOwn(localProjectPlans, key) ? localProjectPlans[key] : undefined;
}
