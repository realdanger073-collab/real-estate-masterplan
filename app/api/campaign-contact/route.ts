import { campaignPreviewEnabled,clearCampaignConsent,markCampaignContact,marketingVisitId } from "@/lib/marketing-server";
import { checkMarketingRateLimit } from "@/lib/rate-limit";
export async function POST(request:Request){
 const ack=()=>new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
 if(!campaignPreviewEnabled()||request.headers.get("origin")!==new URL(request.url).origin||request.headers.get("sec-fetch-site")!=="same-origin")return ack();
 try{
  const length=Number(request.headers.get("content-length"));
  if(!Number.isInteger(length)||length<1||length>32)return ack();
  const body=await request.text();if(body.length!==length||body.length>32)return ack();
  if(body==="withdraw"){await clearCampaignConsent();return ack();}
  if(body!=="whatsapp"&&body!=="phone")return ack();
  if(!await marketingVisitId())return ack();
  const limit=await checkMarketingRateLimit();if(limit.allowed&&limit.configured)await markCampaignContact(body);
 }catch{ /* fail closed, no PII logging */ }
 return ack();
}
