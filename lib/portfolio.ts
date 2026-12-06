import type { Locale } from "./i18n";
import { demandProjects } from "./lead-options";
import { stationProjects } from "./station-projects";
import { projectImages } from "./project-imagery";

export const portfolio = [
  { key: "doha-hills", album: "doha", kind: "sale", cover: projectImages["doha-hills"].src,
    name: demandProjects["doha-hills"], summary: { ar: "مخطط أراضٍ في شمال جدة — استعرض القطع وتواصل مع المبيعات.", en: "Land development in North Jeddah — explore plots and contact sales." }, route: "/projects/doha-hills", contact: "contact" },
  { key: "riwa-1", album: "riwa-1", kind: "upcoming", cover: projectImages["riwa-1"].src,
    name: demandProjects["riwa-1"], summary: { ar: "مشروع قادم — تسجيل رغبة الشراء فقط.", en: "Upcoming project — register purchase interest only." }, route: "/riwa1", contact: "interest" },
  { key: "riwa-2", album: "riwa-2", kind: "upcoming", cover: projectImages["riwa-2"].src,
    name: demandProjects["riwa-2"], summary: { ar: "مشروع قادم — تسجيل رغبة الشراء فقط.", en: "Upcoming project — register purchase interest only." }, route: "/riwa2", contact: "interest" },
  { key: "al-bashayer", album: "albashayer", kind: "lease", cover: projectImages["al-bashayer"].src,
    name: { ar: "البشاير", en: "Al Bashayer" }, summary: { ar: stationProjects["al-bashayer"].ar.offer, en: stationProjects["al-bashayer"].en.offer }, route: "/stations/al-bashayer", contact: "contact" },
  { key: "dhahban", album: "dhahban", kind: "sale", cover: projectImages.dhahban.src,
    name: { ar: "ذهبان", en: "Dhahban" }, summary: { ar: stationProjects.dhahban.ar.offer, en: stationProjects.dhahban.en.offer }, route: "/stations/dhahban", contact: "contact" },
] as const;

export function portfolioHref(locale: Locale, project: (typeof portfolio)[number]) {
  if (locale === "ar" && project.key === "doha-hills") return "/doha";
  if (locale === "ar" && project.kind === "upcoming") return project.route;
  return `/${locale}${project.route}`;
}
