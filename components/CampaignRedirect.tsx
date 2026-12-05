"use client";
import { useEffect } from "react";
export function CampaignRedirect({destination}:{destination:string}){
  useEffect(()=>{ window.location.replace(destination); },[destination]);
  return <a href={destination} className="rounded-lg bg-[#042A46] px-6 py-3 text-white">انتقل إلى موقع عوايد العقارية</a>;
}
