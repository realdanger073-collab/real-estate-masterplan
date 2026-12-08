"use server";
import { findCampaign,recordCampaignConsent,clearCampaignConsent,isCampaignFixture,campaignPreviewEnabled } from "@/lib/marketing-server";
import { checkMarketingRateLimit } from "@/lib/rate-limit";
export async function chooseCampaignConsent(code:string,choice:"yes"|"no"){
 if(!campaignPreviewEnabled()||(choice!=="yes"&&choice!=="no"))return false;
 if(choice==="no"){await clearCampaignConsent();return true;}
 try{
 const campaign=await findCampaign(code);if(!campaign){await clearCampaignConsent();return false;}
 const limit=await checkMarketingRateLimit();if(!limit.allowed||(!limit.configured&&!isCampaignFixture())){await clearCampaignConsent();return false;}
 await recordCampaignConsent(campaign);return true;
 }catch{await clearCampaignConsent();return false;}
}
