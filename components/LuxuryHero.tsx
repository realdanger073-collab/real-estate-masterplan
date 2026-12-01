"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function LuxuryHero({locale, primary, secondary}: {locale: string; primary: string; secondary: string}) {
 const ar=locale==="ar";
 const slides=[
 {image:"/awaed-masterplan.jpg..JPG", title:ar?"الدوحة هيلز من عوايد":"Doha Hills by Awaed", label:ar?"مشروع الدوحة هيلز · جدة":"DOHA HILLS · JEDDAH", detail:ar?"اكتشف مخطط الأراضي والمرافق في شمال جدة.":"Discover the land masterplan and planned amenities in North Jeddah.", href:"projects/doha-hills"},
 {image:"/doha-hills-plan-cover.webp", title:ar?"اكتشف مخطط الدوحة هيلز":"Explore the Doha Hills masterplan", label:ar?"الأراضي والمخطط":"LAND & MASTERPLAN", detail:ar?"استعرض توزيع القطع والطرق والمرافق الموضحة بالمخطط.":"Explore the plots, roads and amenities shown on the plan.", href:"projects/doha-hills"}
 ];
 const [index,setIndex]=useState(0), [playing,setPlaying]=useState(false), [videoFailed,setVideoFailed]=useState(false);
 const video=useRef<HTMLVideoElement>(null);
 const videoSrc=process.env.NEXT_PUBLIC_HOME_HERO_VIDEO;
 useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");setPlaying(!media.matches);const change=()=>setPlaying(!media.matches);media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[]);
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setIndex(i=>(i+1)%2),9000);return()=>window.clearInterval(timer)},[playing]);
 useEffect(()=>{if(playing&&index===0)video.current?.play().catch(()=>{});else video.current?.pause()},[playing,index]);
 const slide=slides[index];
 return <section aria-roledescription="carousel" aria-label={ar?"عرض المشروع":"Project showcase"} className="relative isolate min-h-[calc(100svh-88px)] overflow-hidden bg-[#042A46] text-white">
 {slides.map((s,i)=><div key={s.image} aria-hidden="true" className={`absolute inset-0 -z-20 motion-safe:transition-opacity motion-safe:duration-1000 ${index===i?"opacity-100":"opacity-0"}`}><img src={s.image} alt="" className="h-full w-full object-cover" /></div>)}
 {videoSrc&&!videoFailed&&index===0&&<video ref={video} src={videoSrc} poster={slides[0].image} muted loop playsInline preload="none" onError={()=>setVideoFailed(true)} className="absolute inset-0 -z-10 h-full w-full object-cover" aria-hidden="true"/>}
 <div className="absolute inset-0 -z-[5] bg-gradient-to-t from-[#031F35]/95 via-[#042A46]/40 to-[#042A46]/20"/>
 <div className="mx-auto flex min-h-[calc(100svh-88px)] max-w-[1440px] flex-col justify-end px-7 pb-24 pt-28 sm:px-12 lg:px-20">
 <div key={index} className="max-w-5xl">
 <p className="mb-5 text-xs font-semibold tracking-[.2em] text-[#F7CE1C]">{slide.label}</p>
 <h1 className="text-5xl font-light leading-tight sm:text-7xl lg:text-8xl">{slide.title}</h1>
 <p className="mt-5 max-w-xl text-lg leading-8">{slide.detail}</p>
 <div className="mt-8 flex flex-wrap gap-3"><Link href={`/${locale}/${slide.href}`} className="bg-white px-8 py-4 text-sm font-semibold text-[#042A46]">{primary}</Link><Link href={`/${locale}#contact`} className="border border-white px-8 py-4 text-sm font-semibold">{secondary}</Link></div>
 </div>
 <div className="mt-10 flex flex-wrap items-center gap-4" aria-label={ar?"التحكم بالعرض":"Slideshow controls"}>
 {slides.map((s,i)=><button key={s.image} type="button" aria-label={s.title} aria-pressed={i===index} onClick={()=>{setIndex(i);setPlaying(false)}} className={`h-11 min-w-12 border-b-2 text-sm ${i===index?"border-[#F7CE1C]":"border-white/40"}`}>0{i+1}</button>)}
 <button type="button" onClick={()=>setPlaying(p=>!p)} className="min-h-11 border border-white/50 px-4 text-sm">{playing?(ar?"إيقاف العرض":"Pause"):(ar?"تشغيل العرض":"Play")}</button>
 </div></div></section>
}
