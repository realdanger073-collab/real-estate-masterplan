import type { HeroImage } from "@/components/PublicHero";

export function dohaImage(name: string): HeroImage {
  const base = `/doha-hills/${name}`;
  return { src: `${base}.webp`, candidates: `${base}-mobile.webp 800w, ${base}-medium.webp 1280w, ${base}.webp 1600w` };
}

export const projectImages: Record<"doha-hills" | "riwa-1" | "riwa-2" | "al-bashayer" | "dhahban", HeroImage | undefined> = {
  "doha-hills": dohaImage("site-real-overview"),
  "riwa-1": undefined,
  "riwa-2": undefined,
  "al-bashayer": { src: "/gallery/albashayer/029.webp" },
  dhahban: undefined,
};

// Public project photography only; no substitution from unrelated sites.
export function getProjectPhoto(key: string): HeroImage | undefined {
  const normalized = key === "albashayer" ? "al-bashayer" : key;
  return Object.hasOwn(projectImages, normalized) ? projectImages[normalized as keyof typeof projectImages] : undefined;
}

export function getProjectHeroImages(key: string): HeroImage[] {
  const first = getProjectPhoto(key);
  if (!first) return [];
  if (key === "doha-hills") return [first, dohaImage("site-roads"), dohaImage("site-center")];
  return [first, ...["030","079"].map(n => ({src: `/gallery/albashayer/${n}.webp`}))];
}
