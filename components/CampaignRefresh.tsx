"use client";
import {useRouter} from "next/navigation";
import {useEffect,useState,useTransition} from "react";
export function CampaignRefresh(){
 const router=useRouter();const [auto,setAuto]=useState(false);const [pending,start]=useTransition();
 useEffect(()=>{if(!auto)return;const id=setInterval(()=>{if(document.visibilityState==="visible")start(()=>router.refresh());},60000);return()=>clearInterval(id);},[auto,router]);
 return <div className="flex flex-wrap items-center gap-3 text-sm"><button type="button" disabled={pending} onClick={()=>start(()=>router.refresh())} className="rounded-lg border border-white/40 px-4 py-2 font-semibold">{pending?"جاري التحديث…":"تحديث البيانات"}</button><label className="flex items-center gap-2"><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/> تحديث كل دقيقة</label></div>;
}
