import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignRedirect } from "@/components/CampaignRedirect";
import { campaignDestination } from "@/lib/marketing-model";
import { lookupCampaign } from "@/lib/marketing-server";
import { getSiteUrl } from "@/lib/site-url";
export const dynamic="force-dynamic";
export const metadata:Metadata={
  title:{absolute:"Awaed Real"},
  description:"عوايد العقارية | Awaed Real",
  robots:{index:false,follow:false},
  openGraph:{title:"Awaed Real",siteName:"Awaed Real",description:"عوايد العقارية",images:[new URL("/awaed-logo.webp",getSiteUrl())]},
  twitter:{card:"summary",title:"Awaed Real",description:"عوايد العقارية",images:[new URL("/awaed-logo.webp",getSiteUrl())]}
};
export default async function CampaignLink({params}:{params:Promise<{code:string}>}){
  const {code}=await params;
  let link=null;
  try{link=await lookupCampaign(code);}catch{}
  const destination=link?campaignDestination(link.target,link.code):null;
  if(!destination)notFound();
  return <main dir="rtl" className="mx-auto grid min-h-screen max-w-lg place-content-center justify-items-center gap-6 p-6 text-center"><img src="/awaed-logo.webp" alt="عوايد العقارية" className="h-24 w-auto"/><h1 className="text-3xl font-bold">Awaed Real</h1><CampaignRedirect destination={destination}/></main>;
}
