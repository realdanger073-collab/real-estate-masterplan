type PlanRegion = {
  points: string;
  label: [string, string];
  anchor: [number, number];
  kind: "boundary" | "facility" | "shop";
};

type LocalPlan = { view: [number, number]; regions: PlanRegion[] };

// Pixel coordinates traced from the source sheets listed in docs/portfolio-review.md.
// Each sheet has its own origin and scale.
export const localProjectPlans: Record<string, LocalPlan> = {
  "riwa-1": {
    view: [600, 430],
    regions: [
      { points: "52,73 590,162 590,183 60,360 74,328 81,290 78,238 79,188 81,123 69,96 52,82", label: ["حدود رِواء 1", "Riwa 1 outline"], anchor: [243, 279], kind: "boundary" },
      { points: "87,206 163,204 191,194 255,199 300,191 313,186 319,218 283,219 246,218 205,226 169,238 87,232", label: ["ممر أخضر", "Green corridor"], anchor: [183, 218], kind: "facility" },
      { points: "331,166 377,175 405,165 445,169 451,196 334,233", label: ["مسطح أخضر", "Green space"], anchor: [383, 191], kind: "facility" },
    ],
  },
  "riwa-2": {
    view: [600, 430],
    regions: [
      { points: "145,54 347,87 323,100 310,122 303,179 301,227 309,268 323,289 349,289 90,379", label: ["حدود رِواء 2", "Riwa 2 outline"], anchor: [192, 308], kind: "boundary" },
      { points: "124,202 164,193 189,200 296,185 297,206 188,220 165,215 121,222", label: ["ممر أخضر", "Green corridor"], anchor: [217, 206], kind: "facility" },
      { points: "202,137 225,132 234,156 207,166", label: ["مسطح أخضر", "Green space"], anchor: [218, 148], kind: "facility" },
    ],
  },
  "al-bashayer": {
    view: [710, 500],
    regions: [
      { points: "166,52 533,52 533,428 166,428", label: ["مبنى البشاير · الدور الأرضي", "Al Bashayer Building · Ground floor"], anchor: [345, 150], kind: "boundary" },
      { points: "192,251 268,251 268,336 192,336", label: ["محل 1", "Shop 1"], anchor: [230, 292], kind: "shop" },
      { points: "269,251 343,251 343,336 269,336", label: ["محل 2", "Shop 2"], anchor: [306, 292], kind: "shop" },
      { points: "344,251 419,251 419,336 344,336", label: ["محل 3", "Shop 3"], anchor: [381, 292], kind: "shop" },
      { points: "420,251 496,251 496,336 420,336", label: ["محل 4", "Shop 4"], anchor: [458, 292], kind: "shop" },
      { points: "210,370 485,370 485,427 210,427", label: ["مواقف", "Parking"], anchor: [347, 397], kind: "facility" },
    ],
  },
  dhahban: {
    view: [710, 395],
    regions: [
      { points: "199,72 464,221 414,301 385,325 278,338 194,335 151,314 124,287 106,237 108,206", label: ["حدود موقع محطة ذهبان", "Dhahban Station site outline"], anchor: [258, 241], kind: "boundary" },
      { points: "292,162 311,146 373,178 360,199", label: ["مسطح أخضر", "Landscaped area"], anchor: [332, 173], kind: "facility" },
    ],
  },
};

export function getLocalProjectPlan(key?: string) {
  return key && Object.hasOwn(localProjectPlans, key) ? localProjectPlans[key] : undefined;
}
