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
  geographic?: {
    corners: [[number, number], [number, number], [number, number], [number, number]];
    imagery: "dhahban" | "al-bashayer";
  };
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
      { points: "550,312 551,316 553,317 554,316 568,316 568,315 575,315 575,314 587,314 588,312 592,311 592,309 596,306 597,292 592,291 592,290 584,290 584,289 579,289 579,288 571,288 568,286 555,285 554,293 553,293 553,300 552,300 552,305 551,305 551,312 550,312", label: ["مرفق تعليمي شمالي", "North education site"], anchor: [574.125, 302.5], kind: "facility", symbol: "school", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
      { points: "349,402 348,410 349,410 349,423 350,424 375,422 375,410 374,410 373,400 349,402", label: ["مرفق تعليمي غربي", "West education site"], anchor: [362.0, 416.0], kind: "facility", symbol: "school", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
      { points: "543,412 544,414 544,438 545,438 545,444 546,444 546,453 548,456 552,456 560,452 564,452 571,448 581,446 582,444 587,444 588,442 597,440 599,438 603,438 605,436 610,436 614,434 614,432 616,431 614,422 612,419 612,412 610,410 608,391 606,389 600,390 598,392 594,392 592,394 588,394 586,396 583,396 575,400 571,400 564,404 560,404 559,406 549,408 547,410 544,410 543,412", label: ["مرفق تعليمي أوسط", "Central education site"], anchor: [579.5, 426.5], kind: "facility", symbol: "school", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
      { points: "957,314 956,319 957,319 957,326 958,326 958,334 960,337 960,343 962,345 962,350 964,352 964,356 965,356 966,363 968,365 970,374 975,376 977,374 981,374 982,372 987,372 994,368 1005,365 1006,360 1002,352 1002,349 1000,347 1000,341 998,339 998,335 997,335 996,327 994,323 992,302 981,305 976,308 972,308 965,312 960,312 959,314 957,314", label: ["مرفق تعليمي شرقي", "East education site"], anchor: [979.5, 340.0], kind: "facility", symbol: "school", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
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
      { points: "322,333 353,330 363,353 345,371 324,370", label: ["مسجد الممر الأوسط", "Central corridor mosque"], anchor: [342,350], kind: "facility", symbol: "mosque" },
      { points: "449,465 471,462 477,493 453,503", label: ["مسجد جنوبي", "South mosque"], anchor: [462,481], kind: "facility", symbol: "mosque" },
      { points: "430,178 431,181 434,181 434,182 441,182 441,183 447,183 447,184 455,184 457,186 466,186 466,187 476,188 478,184 478,177 479,177 479,172 480,172 480,164 481,164 480,158 473,158 472,156 455,155 449,152 435,152 434,160 432,164 431,178 430,178", label: ["المدرسة الشمالية", "North school"], anchor: [455.857, 168.0], kind: "facility", symbol: "school", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
      { points: "376,517 376,524 383,524 384,522 395,520 396,518 400,518 401,516 405,516 406,514 415,512 416,501 417,501 417,496 418,496 418,489 420,485 422,463 423,463 423,457 424,457 425,446 426,446 426,440 407,440 403,442 392,442 391,444 388,445 386,465 384,468 384,477 383,477 382,489 381,489 381,495 380,495 380,503 379,503 379,508 378,508 378,515 376,517", label: ["المدرسة الجنوبية", "South school"], anchor: [401.515, 481.0], kind: "facility", symbol: "school", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
      { points: "439,204 438,218 472,223 476,192 474,192 472,189 469,189 468,191 463,190 463,188 454,189 453,186 450,186 450,185 446,186 443,184 441,186 443,190 443,194 440,197 441,204 439,204", label: ["المركز الصحي", "Health center"], anchor: [457.702, 200.5], kind: "facility", symbol: "health", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
      { points: "419,250 420,251 434,251 434,250 442,250 442,249 451,248 451,244 453,242 452,241 453,234 455,233 454,223 451,221 444,222 441,219 438,219 438,221 435,221 435,218 423,217 422,219 423,226 420,229 421,237 419,237 419,250", label: ["مسجد شمالي", "North mosque"], anchor: [436.799, 235.5], kind: "facility", symbol: "mosque", source: ["لوحة تسويق المشروع · رقمنة مرجعية", "Project presentation · reference digitization"] },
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
