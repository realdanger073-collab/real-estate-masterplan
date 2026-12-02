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
  dateLabel: "الثلاثاء إلى الخميس، 15–17 ديسمبر 2026",
  startsAt: "17:00",
  endsAt: "21:00",
  snapchat: "https://www.snapchat.com/add/fahd-amer01",
};

export function openingHours(value: unknown) {
  return !isOpeningTime(value) || value === dohaOpening.startsAt
    ? "يوميًا من 5 مساءً إلى 9 مساءً بتوقيت جدة"
    : `يوميًا من ${value} إلى 21:00 بتوقيت جدة`;
}
