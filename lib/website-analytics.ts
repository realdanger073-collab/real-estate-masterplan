// Shared, pure policy. No raw query strings, fragments, contact data or influencer names in analytics payloads.
export const officialAnalyticsHosts=["awaedreal.sa","www.awaedreal.sa"] as const;
export function isOfficialAnalyticsHost(hostname:string){
  return officialAnalyticsHosts.some(host=>host===hostname);
}
const publicPage=/^\/(?:ar|en)(?:\/(?:projects(?:\/(?:doha-hills|riwa-1|riwa-2|al-bashayer|dhahban))?|upcoming\/(?:riwa-1|riwa-2)|stations\/(?:al-bashayer|dhahban)|riwa[12]|properties(?:\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})?|masterplan|about|services|offers|gallery))?\/?$/i;
export function isWebsiteAnalyticsPath(path:string){
  return publicPage.test(path)||/^\/(?:doha|doha_pdf|riwa1|riwa2)\/?$/.test(path);
}
const sources=new Set(["snapchat","tiktok","google","instagram","facebook","bing","youtube","newsletter"]);
const media=new Set(["paid_social","influencer","organic_social","cpc","organic","referral","email","social"]);
const campaigns=new Set(["awaed_marketing","doha_marketing","riwa1_marketing","riwa2_marketing","al_bashayer_marketing","dhahban_marketing","ar_marketing","en_marketing","doha_launch_dec26","doha_opening_202612"]);
const launchCampaigns = new Set(["doha_launch_dec26", "doha_opening_202612"]);
const launchCreatives = new Set(["developer", "opening", "time", "next", "land", "time_machine", "v01_opening", "v02_time_machine"]);
export function approvedCampaignParameters(readValues: (key: string) => readonly string[]) {
  const result = new URLSearchParams();
  for (const [key, allowed] of [["utm_source", sources], ["utm_medium", media], ["utm_campaign", campaigns]] as const) {
    const values = readValues(key);
    if (values.length === 1 && allowed.has(values[0])) result.set(key, values[0]);
  }
  const content = readValues("utm_content");
  if (content.length === 1 && launchCampaigns.has(result.get("utm_campaign") ?? "") && launchCreatives.has(content[0]) && result.get("utm_source") && result.get("utm_medium")) result.set("utm_content", content[0]);
  return result;
}

export type LeadAttribution = { utm_source: string; utm_medium: string; utm_campaign: string; utm_content: string | null };

// Allowlisted campaign labels only; never persist click IDs, raw URLs, referrers or personal data.
export function approvedLeadAttribution(readValues: (key: string) => readonly string[]): LeadAttribution | null {
  const query = approvedCampaignParameters(readValues);
  const utm_source = query.get("utm_source"), utm_medium = query.get("utm_medium"), utm_campaign = query.get("utm_campaign");
  if (!utm_source || !utm_medium || !utm_campaign) return null;
  return {utm_source, utm_medium, utm_campaign, utm_content: query.get("utm_content")};
}
export const leadAttributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
export const leadAdvertisingConsent = process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2 === "1" ? "snap-tiktok-v2" : "snap-tiktok-v1";
export function leadAttributionFromForm(form: FormData): LeadAttribution | null {
  if (form.getAll("marketing_attribution_consent").length !== 1 || form.get("marketing_attribution_consent") !== leadAdvertisingConsent) return null;
  return approvedLeadAttribution(key => form.getAll(key).map(value => typeof value === "string" ? value : ""));
}
export function leadAttributionLabel(row: Partial<Record<keyof LeadAttribution, string | null>>): string | null {
  const attribution = approvedLeadAttribution(key => { const value = row[key as keyof LeadAttribution]; return typeof value === "string" ? [value] : []; });
  if (!attribution) return null;
  const sourceNames: Record<string,string> = {tiktok:"TikTok",snapchat:"Snapchat",google:"Google",instagram:"Instagram",facebook:"Facebook",bing:"Bing",youtube:"YouTube",newsletter:"Newsletter"};
  return [sourceNames[attribution.utm_source] ?? attribution.utm_source, attribution.utm_medium, attribution.utm_campaign, attribution.utm_content].filter(Boolean).join(" / ");
}

export function approvedLandingParameters(query: Record<string, string | string[] | undefined>) {
  return approvedCampaignParameters(key => {
    const value = query[key];
    return typeof value === "string" ? [value] : (value ?? []);
  });
}

export function safeAnalyticsLocation(raw:string):string|null{
  try{
    const url=new URL(raw);
    if(url.protocol!=="https:"||url.username||url.password||url.port||!isOfficialAnalyticsHost(url.hostname)||!isWebsiteAnalyticsPath(url.pathname))return null;
    const result=new URL(url.origin+url.pathname.replace(/\/$/,""));
    result.search = approvedCampaignParameters(key => url.searchParams.getAll(key)).toString();
    return result.toString();
  }catch{return null;}
}
export function safeAnalyticsReferrer(raw:string){
  if(!raw)return "";
  try{
    const u=new URL(raw);
    if(u.protocol!=="https:"||u.username||u.password)return "";
    if(isOfficialAnalyticsHost(u.hostname))return safeAnalyticsLocation(raw)?.split("?")[0]??"";
    // Retain only established acquisition origins, never arbitrary referrer path, query or user-controlled hostname.
    return /^(?:www\.)?(?:google\.(?:com|com\.sa|sa)|bing\.com|snapchat\.com|tiktok\.com|instagram\.com|facebook\.com|youtube\.com)$/i.test(u.hostname) ? u.origin : "";
  }catch{return "";}
}
export function isIndexingEnabled(siteUrl:string|undefined,enabled:string|undefined){
  // Explicit release gate; all preview, unknown and CI origins remain noindex.
  return enabled==="1" && siteUrl?.trim()==="https://awaedreal.sa";
}
