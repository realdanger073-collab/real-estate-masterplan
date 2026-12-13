import "server-only";
import { checkedState, safeTouchRow, touchConsent } from "@/lib/lead-touch";
import { marketingEnabled } from "@/lib/marketing-policy";
import { isCampaignFixture } from "@/lib/marketing-server";
export function leadTouchEnabled(){
 return process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2==="1"&&(isCampaignFixture()||marketingEnabled(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL));
}
export function leadTouchFields(form:FormData){
 if(!leadTouchEnabled()||form.getAll("marketing_attribution_consent").length!==1||form.get("marketing_attribution_consent")!==touchConsent||form.getAll("lead_touch").length!==1)return {};
 const raw=form.get("lead_touch");if(typeof raw!=="string"||raw.length>6500)return {};
 try{const state=checkedState(JSON.parse(raw),Date.now(),isCampaignFixture());return state?safeTouchRow(state):{};}catch{return {};}
}
