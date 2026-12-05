"use server";
import { requireAdmin } from "@/lib/supabase/admin";
import { campaignCodePattern, campaignPlatforms, isCampaignTarget } from "@/lib/marketing-model";
import { marketingEnabled, newCampaignCode } from "@/lib/marketing-server";
import { revalidatePath } from "next/cache";

export async function createMarketingLink(form:FormData){
  const {supabase,user}=await requireAdmin();
  if(!marketingEnabled())throw new Error("Campaign analytics disabled");
  const label=String(form.get("label")??"").trim();
  const platform=form.get("platform"),target=form.get("target");
  if(!label||label.length>120||/[\u0000-\u001f\u007f]/.test(label)||typeof platform!=="string"||!Object.hasOwn(campaignPlatforms,platform)||!isCampaignTarget(target))throw new Error("Invalid campaign");
  for(let attempt=0;attempt<3;attempt++){
    const {error}=await supabase.from("marketing_links").insert({code:newCampaignCode(),label,platform,target,created_by:user.id});
    if(!error){revalidatePath("/admin/marketing");return;}
    if(error.code!=="23505")throw new Error("Could not create campaign link");
  }
  throw new Error("Could not allocate campaign code");
}
export async function toggleMarketingLink(form:FormData){
  const {supabase}=await requireAdmin();
  if(!marketingEnabled())throw new Error("Campaign analytics disabled");
  const code=String(form.get("code")??""),active=form.get("active");
  if(!campaignCodePattern.test(code)||(active!=="true"&&active!=="false"))throw new Error("Invalid campaign");
  const {error,data}=await supabase.from("marketing_links").update({active:active==="true"}).eq("code",code).select("code").maybeSingle();
  if(error||!data)throw new Error("Could not update campaign");
  revalidatePath("/admin/marketing");
}
