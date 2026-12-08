import { campaignPublicPath } from "@/lib/campaign-short-links";
import {requireAdmin} from "@/lib/supabase/admin";
import {campaignPreviewEnabled} from "@/lib/marketing-server";
import {getCampaignReport} from "@/lib/marketing-report";
import {campaignMetrics,platforms} from "@/lib/marketing-policy";
import {campaignWorkbook} from "@/lib/marketing-xlsx";
import {getSiteUrl} from "@/lib/site-url";
export const dynamic="force-dynamic";
export async function GET(){
 const {supabase}=await requireAdmin();
 const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow"};
 if(!campaignPreviewEnabled())return new Response(null,{status:404,headers});
 try{
 const rows:(string|number|null)[][]=[["المؤثر","المنصة","الرابط","موعد الإعلان","نشط","التكلفة (ر.س)","متصفحات فريدة","واتساب","اتصال","استفسارات","طلبات العملاء","متصفحات متحولة","معدل التحويل %","تكلفة العميل"]];
 for(const r of await getCampaignReport(supabase)){const m=campaignMetrics(r.cost_sar,r.visitors,r.converted);rows.push([r.influencer,platforms[r.platform],getSiteUrl()+campaignPublicPath(r.code),r.scheduled_on,r.active?"نعم":"لا",Number(r.cost_sar),Number(r.visitors),Number(r.whatsapp),Number(r.phone),Number(r.inquiries),Number(r.requests),Number(r.converted),m.conversion,m.costPerLead]);}
 return new Response(new Uint8Array(campaignWorkbook(rows)),{headers:{...headers,"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":'attachment; filename="awaed-campaigns.xlsx"'}});
 }catch{return new Response("تعذر تصدير تقرير الحملات",{status:503,headers});}
}
