import { approvedLeadAttribution, isOfficialAnalyticsHost, isWebsiteAnalyticsPath, leadAdvertisingConsent, leadAttributionKeys, type LeadAttribution } from "@/lib/website-analytics";

const storageKey = "awaed-lead-attribution-v1";
const consentKey = "awaed-analytics-consent";
const maxAge = 30 * 60 * 1000;

export function clearLeadAttribution() {
  try { sessionStorage.removeItem(storageKey); } catch {}
}

// The first-party lead attribution is separate from the ad pixels. Capture only after advertising consent.
// Keep the approved source for 30 minutes after observing a campaign URL; plain internal navigation does not extend expiry.
export function captureLeadAttribution(raw: string, now = Date.now()): LeadAttribution | null {
  try {
    if (localStorage.getItem(consentKey) !== leadAdvertisingConsent) { clearLeadAttribution(); return null; }
    const url = new URL(raw);
    const fixture = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_SITE_URL === "http://127.0.0.1:13100" && process.env.NEXT_PUBLIC_SUPABASE_URL === "http://127.0.0.1:13912" && url.origin === "http://127.0.0.1:13100";
    const permitted = isOfficialAnalyticsHost(url.hostname) || url.hostname === "awaed-real-estate-preview.realdanger073.workers.dev";
    if ((!fixture && (!permitted || url.protocol !== "https:" || url.port)) || url.username || url.password || !isWebsiteAnalyticsPath(url.pathname)) return null;
    if (leadAttributionKeys.some(key => url.searchParams.has(key))) {
      const attribution = approvedLeadAttribution(key => url.searchParams.getAll(key));
      if (!attribution) { clearLeadAttribution(); return null; }
      sessionStorage.setItem(storageKey, JSON.stringify({ attribution, capturedAt: now }));
      return attribution;
    }
    if (url.searchParams.has("campaign_ref")) { clearLeadAttribution(); return null; }
    const stored = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
    if (!stored || !Number.isFinite(stored.capturedAt) || stored.capturedAt > now || now - stored.capturedAt >= maxAge) { clearLeadAttribution(); return null; }
    const attribution = approvedLeadAttribution(key => typeof stored.attribution?.[key] === "string" ? [stored.attribution[key]] : []);
    if (!attribution) clearLeadAttribution();
    return attribution;
  } catch { clearLeadAttribution(); return null; }
}

// Recheck the current preference at submit time, including withdrawal in another tab.
export function attachLeadAttribution(form: FormData) {
  for (const key of leadAttributionKeys) form.delete(key);
  form.delete("marketing_attribution_consent");
  if (typeof window === "undefined") return;
  const attribution = captureLeadAttribution(window.location.href);
  if (!attribution) return;
  for (const key of leadAttributionKeys) { const value = attribution[key]; if (value) form.set(key, value); }
  form.set("marketing_attribution_consent", leadAdvertisingConsent);
}
