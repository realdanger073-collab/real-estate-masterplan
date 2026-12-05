import type { HeroImage } from "@/components/PublicHero";

export function dohaImage(name: string): HeroImage {
  const base = `/doha-hills/${name}`;
  return { src: `${base}.webp`, candidates: `${base}-mobile.webp 800w, ${base}-medium.webp 1280w, ${base}.webp 1600w` };
}

export const projectImages = {
  "doha-hills": { ...dohaImage("concept-overview"), focus: "50% 57%" },
  "riwa-1": {
    src: "/gallery/riwa/071.webp",
    candidates: "/visual/riwa-1-640.webp 640w, /visual/riwa-1-1024.webp 1024w, /gallery/riwa/071.webp 1600w",
    focus: "50% 59%",
  },
  "riwa-2": {
    src: "/gallery/riwa/005.webp",
    candidates: "/visual/riwa-2-640.webp 640w, /visual/riwa-2-1024.webp 1024w, /gallery/riwa/005.webp 1600w",
    focus: "57% 58%", mobileFocus: "63% 54%",
  },
  "al-bashayer": {
    src: "/gallery/videos/albashayer-building.webp",
    candidates: "/visual/bashayer-640.webp 640w, /gallery/videos/albashayer-building.webp 960w",
    focus: "52% 55%", mobileFocus: "57% 51%",
  },
  dhahban: {
    src: "/gallery/dhahban/001.webp",
    candidates: "/visual/dhahban-640.webp 640w, /gallery/dhahban/001.webp 830w",
    focus: "49% 53%", mobileFocus: "46% 53%",
  },
} satisfies Record<string, HeroImage>;

// Only curated architectural concepts belong in public project covers.
export function getFutureProjectImage(key: string): HeroImage | undefined {
  const normalized = key === "albashayer" ? "al-bashayer" : key;
  return Object.hasOwn(projectImages, normalized) ? projectImages[normalized as keyof typeof projectImages] : undefined;
}

export const futureConcept = {
  ar: "تصوّر مستقبلي توضيحي",
  en: "Illustrative future concept",
};
