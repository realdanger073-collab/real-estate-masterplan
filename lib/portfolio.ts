import type { Locale } from "./i18n";
import { demandProjects } from "./lead-options";
import { stationProjects } from "./station-projects";

export const portfolio = [
  { key: "doha-hills", album: "doha", kind: "sale", cover: "/doha-hills/concept-overview-medium.webp",
    name: demandProjects["doha-hills"], summary: { ar: "مخطط أراضٍ في شمال جدة.", en: "A land development in North Jeddah." }, route: "/projects/doha-hills", contact: "contact" },
  { key: "riwa-1", album: "riwa-1", kind: "upcoming", cover: "/gallery/riwa/thumbs/071.webp",
    name: demandProjects["riwa-1"], summary: { ar: "مشروع قادم يستقبل رغبات الشراء.", en: "An upcoming project accepting purchase interest." }, route: "/riwa1", contact: "interest" },
  { key: "riwa-2", album: "riwa-2", kind: "upcoming", cover: "/gallery/riwa/thumbs/005.webp",
    name: demandProjects["riwa-2"], summary: { ar: "مشروع قادم يستقبل رغبات الشراء.", en: "An upcoming project accepting purchase interest." }, route: "/riwa2", contact: "interest" },
  { key: "al-bashayer", album: "albashayer", kind: "lease", cover: "/gallery/albashayer/thumbs/001.webp",
    name: { ar: "البشاير", en: "Al Bashayer" }, summary: { ar: stationProjects["al-bashayer"].ar.offer, en: stationProjects["al-bashayer"].en.offer }, route: "/stations/al-bashayer", contact: "contact" },
  { key: "dhahban", album: "dhahban", kind: "sale", cover: "/gallery/dhahban/thumbs/001.webp",
    name: { ar: "ذهبان", en: "Dhahban" }, summary: { ar: stationProjects.dhahban.ar.offer, en: stationProjects.dhahban.en.offer }, route: "/stations/dhahban", contact: "contact" },
] as const;

export function portfolioHref(locale: Locale, project: (typeof portfolio)[number]) {
  if (locale === "ar" && project.key === "doha-hills") return "/doha";
  if (locale === "ar" && project.kind === "upcoming") return project.route;
  return `/${locale}${project.route}`;
}
