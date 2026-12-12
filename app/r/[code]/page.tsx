import { notFound, redirect } from "next/navigation";
import { findCampaign } from "@/lib/marketing-server";
import { approvedLandingParameters } from "@/lib/website-analytics";
export const dynamic="force-dynamic";
export const metadata={title:"Awaed Real Estate",robots:{index:false,follow:false},referrer:"no-referrer" as const};
export default async function CampaignEntry({params, searchParams}:{params:Promise<{code:string}>; searchParams:Promise<Record<string, string | string[] | undefined>>}){
 const {code}=await params;
 const campaign=await findCampaign(code).catch(()=>null);if(!campaign)notFound();
 const attribution = approvedLandingParameters(await searchParams);
 attribution.set("campaign_ref", code);
 redirect(`${campaign.destination}?${attribution}`);
}
