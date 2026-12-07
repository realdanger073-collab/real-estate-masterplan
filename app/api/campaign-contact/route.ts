import { campaignPreviewEnabled,clearCampaignConsent,markCampaignContact,marketingVisitId,isCampaignFixture } from "@/lib/marketing-server";
import { checkMarketingRateLimit } from "@/lib/rate-limit";
export async function POST(request:Request){
 // Compare against the explicitly configured public origin, not the URL reconstructed by a reverse proxy.
 const ack=()=>new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
 if(!campaignPreviewEnabled()||request.headers.get("origin")!==process.env.NEXT_PUBLIC_SITE_URL?.trim()||request.headers.get("sec-fetch-site")!=="same-origin")return ack();
 try{
  const reader=request.body?.getReader();if(!reader)return ack();
  const chunks:Uint8Array[]=[];let length=0;
  while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>32){await reader.cancel();return ack();}chunks.push(value);}
  const body=Buffer.concat(chunks).toString("utf8");
  if(body==="withdraw"){await clearCampaignConsent();return ack();}
  if(body!=="whatsapp"&&body!=="phone")return ack();
  if(!await marketingVisitId())return ack();
  const limit=await checkMarketingRateLimit();if(limit.allowed&&(limit.configured||isCampaignFixture()))await markCampaignContact(body);
 }catch{ /* fail closed, no PII logging */ }
 return ack();
}
