export const campaignTargets = {
  "/ar": "عوايد العقارية",
  "/en": "Awaed Real",
  "/doha": "الدوحة هيلز",
  "/riwa1": "رِواء 1",
  "/riwa2": "رِواء 2",
  "/ar/projects/al-bashayer": "البشاير",
  "/ar/projects/dhahban": "ذهبان",
} as const;
export const campaignPlatforms = { snapchat: "سناب شات", tiktok: "تيك توك", other: "أخرى" } as const;
export type CampaignTarget = keyof typeof campaignTargets;
export const campaignCodePattern = /^[A-Za-z0-9_-]{16}$/;
export const campaignUuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isCampaignTarget(value: unknown): value is CampaignTarget {
  return typeof value === "string" && Object.hasOwn(campaignTargets, value);
}
export function campaignDestination(target: unknown, code: string) {
  if (!isCampaignTarget(target) || !campaignCodePattern.test(code)) return null;
  return target + "?ref=" + encodeURIComponent(code);
}
export function isCampaignPublicPath(path: string) {
  return /^\/(?:ar|en)(?:\/(?:projects(?:\/(?:doha-hills|riwa-1|riwa-2|al-bashayer|dhahban))?|upcoming\/(?:riwa-1|riwa-2)|stations\/(?:al-bashayer|dhahban)|riwa[12]|offers|properties(?:\/[0-9a-f-]{36})?|masterplan|about|contact|services|gallery|privacy))?\/?$/i.test(path)
    || /^\/(?:doha|riwa1|riwa2)\/?$/.test(path);
}
export function normalizedCampaignPhone(value: string) {
  let digits = value.replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) - (d.charCodeAt(0) >= 0x6f0 ? 0x6f0 : 0x660))).replace(/\D/g,"");
  if (digits.startsWith("00")) digits=digits.slice(2);
  if (/^05\d{8}$/.test(digits)) digits="966"+digits.slice(1);
  else if (/^5\d{8}$/.test(digits)) digits="966"+digits;
  return /^\d{8,15}$/.test(digits) ? digits : null;
}
export function campaignDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value+"T00:00:00+03:00");
  if (!Number.isFinite(date.getTime())) return null;
  const local = new Date(date.getTime()+3*3600000).toISOString().slice(0,10);
  return local === value ? date : null;
}
