import { DOHA_REFERENCE } from "./parcel-plan";

export function isOpeningTime(value: unknown): value is string {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function httpsLink(value: unknown) {
  if (typeof value !== "string" || value.length > 500) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export const dohaOpening = {
  startsOn: "2026-12-15",
  endsOn: "2026-12-17",
  dateLabel: "15–17 ديسمبر 2026",
  hoursLabel: "يوميًا من 5 مساءً إلى 9 مساءً بتوقيت السعودية",
  englishDate: "December 15–17, 2026",
  englishHours: "Daily from 5 PM to 9 PM (Saudi time)",
  snapchat: "https://www.snapchat.com/add/fahd-amer01",
  site: `https://www.openstreetmap.org/?mlat=${DOHA_REFERENCE.lat}&mlon=${DOHA_REFERENCE.lng}#map=16/${DOHA_REFERENCE.lat}/${DOHA_REFERENCE.lng}`,
};

export function openingSite(value: unknown) {
  return httpsLink(value) ?? dohaOpening.site;
}
export const openingWindows = Array.from({ length: 3 }, (_, day) => ({
  start: Date.parse(`2026-12-${15 + day}T17:00:00+03:00`),
  end: Date.parse(`2026-12-${15 + day}T21:00:00+03:00`),
}));

export function openingStatus(now: number) {
  const next = openingWindows.find(({ end }) => now < end);
  if (!next) return { phase: "ended" as const };
  if (now >= next.start) return { phase: "open" as const };
  return { phase: now < openingWindows[0].start ? "upcoming" as const : "closed" as const, nextStart: next.start };
}
