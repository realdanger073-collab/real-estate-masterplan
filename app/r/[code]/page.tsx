import { notFound, redirect } from "next/navigation";
import { findCampaign } from "@/lib/marketing-server";
export const dynamic="force-dynamic";
export const metadata={title:"Awaed Real Estate",robots:{index:false,follow:false},referrer:"no-referrer" as const};
export default async function CampaignEntry({params}:{params:Promise<{code:string}>}){
 const {code}=await params;
 const campaign=await findCampaign(code).catch(()=>null);if(!campaign)notFound();
 redirect(campaign.destination+"?campaign_ref="+encodeURIComponent(code));
}
