import "server-only";
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { salesService } from "@/lib/supabase/sales-service";
import { campaignCodePattern, campaignUuidPattern, isCampaignTarget, normalizedCampaignPhone } from "@/lib/marketing-model";

export const MARKETING_COOKIE = "awaed_campaign";
export const MARKETING_CONSENT_COOKIE = "awaed_campaign_consent";
export const MARKETING_TTL = 30*86400;
export type Attribution = { code: string; visitor: string; expires: number };
export function marketingEnabled() {
  return process.env.AWAED_MARKETING_ENABLED === "1" && (process.env.AWAED_MARKETING_SIGNING_KEY?.length ?? 0) >= 32;
}
function mac(value: string) {
  const key=process.env.AWAED_MARKETING_SIGNING_KEY;
  if (!key || key.length < 32) throw new Error("Campaign signing unavailable");
  return createHmac("sha256",key).update(value).digest("hex");
}
export function newCampaignCode() { return randomBytes(12).toString("base64url"); }
export function signAttribution(value: Attribution) {
  const payload=Buffer.from(JSON.stringify(value)).toString("base64url");
  return payload+"."+mac("cookie:"+payload);
}
export function readAttribution(raw?: string): Attribution | null {
  if (!marketingEnabled() || !raw || raw.length>512) return null;
  try {
    const parts=raw.split(".");
    if(parts.length!==2 || !/^[a-f0-9]{64}$/.test(parts[1])) return null;
    if(!timingSafeEqual(Buffer.from(parts[1],"hex"),Buffer.from(mac("cookie:"+parts[0]),"hex"))) return null;
    const a=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8")) as Attribution;
    return campaignCodePattern.test(a.code) && campaignUuidPattern.test(a.visitor) && Number.isSafeInteger(a.expires)
      && a.expires>Date.now()/1000 && a.expires<=Date.now()/1000+MARKETING_TTL+60 ? a : null;
  } catch { return null; }
}
export async function lookupCampaign(code: string) {
  if (!marketingEnabled() || !campaignCodePattern.test(code)) return null;
  const {data,error}=await salesService().from("marketing_links").select("code,target").eq("code",code).eq("active",true).maybeSingle();
  if(error || !data || !isCampaignTarget(data.target)) return null;
  return {code: String(data.code),target:data.target};
}
export function freshAttribution(code:string,previous:Attribution|null): Attribution {
  return { code, visitor: previous?.visitor ?? randomUUID(), expires:Math.floor(Date.now()/1000)+MARKETING_TTL };
}
export async function writeCampaignEvent(a:Attribution, kind:"visit"|"whatsapp"|"call"|"inquiry"|"interest"|"partnership", eventId:string, phone?:string, leadId?:string, project?:string) {
  if (!marketingEnabled() || !campaignUuidPattern.test(eventId) || !await lookupCampaign(a.code)) return false;
  const normalized=phone ? normalizedCampaignPhone(phone) : null;
  if (leadId && (!campaignUuidPattern.test(leadId) || !normalized)) return false;
  const {error}=await salesService().from("marketing_events").upsert({
    id:eventId, code:a.code, visitor:a.visitor, kind, lead_id:leadId??null,
    customer_digest:normalized?mac("customer:"+normalized):null, project:project??null,
  },{onConflict:"id",ignoreDuplicates:true});
  return !error;
}
// Called only after an actual lead was successfully persisted. Analytics failure must not block customer requests.
export async function attributeSavedLead(kind:"inquiry"|"interest"|"partnership", leadId:string, phone:string, project?:string) {
  if(!marketingEnabled()) return;
  try {
    const jar=await cookies();
    if(jar.get(MARKETING_CONSENT_COOKIE)?.value!=="yes")return;
    const a=readAttribution(jar.get(MARKETING_COOKIE)?.value);
    if(a) await writeCampaignEvent(a,kind,leadId,phone,leadId,project);
  } catch { console.warn("Campaign attribution unavailable"); }
}
