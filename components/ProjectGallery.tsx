"use client";
import {useState,useRef,useEffect} from "react";
import albums from "@/data/gallery-draft.json";
import { GalleryVideo } from "./GalleryVideo";
const projectVideos: Record<string,{file:string;ar:string;en:string}[]> = {"doha": [{"file": "doha-site", "ar": "\u062c\u0648\u0644\u0629 \u0641\u064a \u0627\u0644\u0645\u0648\u0642\u0639", "en": "Site tour"}, {"file": "doha-concept", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0633\u062a\u0642\u0628\u0644\u064a", "en": "Future concept"}], "albashayer": [{"file": "albashayer-building", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0628\u0646\u0649 \u0627\u0644\u0628\u0634\u0627\u0626\u0631", "en": "Al Bashayer building concept"}, {"file": "albashayer-station", "ar": "\u062a\u0635\u0648\u0631 \u0645\u062d\u0637\u0629 \u0627\u0644\u0628\u0634\u0627\u0626\u0631", "en": "Al Bashayer station concept"}], "dhahban": [{"file": "dhahban", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0639\u0645\u0627\u0631\u064a", "en": "Architectural concept"}], "riwa-1": [{"file": "riwa-site", "ar": "\u0644\u0642\u0637\u0627\u062a \u0645\u0634\u062a\u0631\u0643\u0629 \u0644\u0645\u0648\u0642\u0639 \u0631\u0648\u0627\u0621", "en": "Shared Riwa site footage"}, {"file": "riwa-concept", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0633\u062a\u0642\u0628\u0644\u064a \u0645\u0634\u062a\u0631\u0643 \u0644\u0631\u0648\u0627\u0621", "en": "Shared Riwa future concept"}], "riwa-2": [{"file": "riwa-concept", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0633\u062a\u0642\u0628\u0644\u064a \u0645\u0634\u062a\u0631\u0643 \u0644\u0631\u0648\u0627\u0621", "en": "Shared Riwa future concept"}, {"file": "riwa-site", "ar": "\u0644\u0642\u0637\u0627\u062a \u0645\u0634\u062a\u0631\u0643\u0629 \u0644\u0645\u0648\u0642\u0639 \u0631\u0648\u0627\u0621", "en": "Shared Riwa site footage"}]};
export function ProjectGallery({locale,project,projectName,showBashayer=false,headingLevel}:{locale:"ar"|"en";project?:string;projectName?:string;showBashayer?:boolean;headingLevel?:"h1"|"h2"}) {
 const Heading=headingLevel??(project?"h2":"h1");
 const ar=locale==="ar";
 const [selected,setSelected]=useState(project??"all");
 const [media,setMedia]=useState<"all"|"photos"|"videos">("all");
 const [limit,setLimit]=useState(12);
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 const [active,setActive]=useState<number|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const opener=useRef<HTMLButtonElement|null>(null);
 const touch=useRef<{x:number;y:number}|null>(null);
 const visibleAlbums=project?albums.filter(a=>a.id===project):albums.filter(a=>a.id!=="albashayer"||showBashayer);
 const chosen=visibleAlbums.filter(album=>selected==="all"||album.id===selected);
 const images=[...new Map(chosen.flatMap(album=>album.images.map(src=>[src,{src,name:ar?album.ar:album.en}] as const))).values()];
 const videos=[...new Map(chosen.flatMap(album=>(projectVideos[album.id]??[]).map(video=>[video.file,video] as const))).values()];
 useEffect(()=>{if(active!==null&&!dialog.current?.open)dialog.current?.showModal();},[active]);
 const close=()=>dialog.current?.close();
 const onClose=()=>{setActive(null);touch.current=null;opener.current?.focus({preventScroll:true});};
 const move=(delta:number)=>setActive(i=>i===null?null:(i+delta+images.length)%images.length);
 return <section className="awaed-shell awaed-section awaed-project-gallery" dir={ar?"rtl":"ltr"}>
 <Heading className="awaed-section-title text-ink">{projectName ? (ar ? "معرض "+projectName : projectName+" Gallery") : (ar?"معرض مشاريع عوايد العقارية":"Awaed Real Estate Gallery")}</Heading>
 <div className="lab-gallery-controls">
 {!project&&<p className="lab-gallery-filter-title">{ar?"المشروع":"PROJECT"}</p>}
 {!project&&<div className="my-4 flex flex-wrap gap-3">{[{id:"all",ar:"جميع المشاريع",en:"All projects"},...visibleAlbums].map(a=><button key={a.id} type="button" disabled={!ready} aria-pressed={selected===a.id} onClick={()=>{setSelected(a.id);setLimit(12);}} className="awaed-gallery-filter">{ar?a.ar:a.en}</button>)}</div>}
 <p className="lab-gallery-filter-title">{ar?"الوسائط":"MEDIA"}</p>
 <div className="my-3 flex flex-wrap gap-2" aria-label={ar?"نوع الوسائط":"Media type"}>{(["all","photos","videos"] as const).map((type,index)=><button key={type} type="button" disabled={!ready} aria-pressed={media===type} onClick={()=>setMedia(type)} className="awaed-gallery-filter">{(ar?["الكل","الصور","الفيديوهات"]:["All media","Photos","Videos"])[index]}</button>)}</div>
 </div>
 <p role="status" className="mb-4 text-sm text-ink-soft">{ar ? (media==="videos" ? videos.length+" فيديو" : media==="photos" ? images.length+" صورة" : images.length+" صورة · "+videos.length+" فيديو") : (media==="videos" ? videos.length+" videos" : media==="photos" ? images.length+" photos" : images.length+" photos · "+videos.length+" videos")}</p>
 {media!=="videos"&&<><div data-testid="gallery-images" className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:gap-4 xl:grid-cols-4">{images.slice(0,limit).map(({src,name},i)=><button type="button" disabled={!ready} key={src} onClick={event=>{opener.current=event.currentTarget;setActive(i);}} className="awaed-gallery-thumb aspect-[4/3] overflow-hidden bg-[#F5F2ED] focus-visible:outline-2"><img src={src.replace(/([^/]+)\.[^.]+$/, "thumbs/$1.webp")} width={640} height={480} loading="lazy" decoding="async" alt={name+" "+(i+1)} className="h-full w-full object-cover"/></button>)}</div>
 {limit<images.length&&<button type="button" disabled={!ready} onClick={()=>setLimit(n=>n+12)} className="awaed-button awaed-button-outline mt-8">{ar?"عرض المزيد":"Show more"}</button>}</>}
 {media!=="photos"&&<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{videos.map(v=><figure key={v.file}><GalleryVideo poster={`/gallery/videos/${v.file}.webp`} className="aspect-video w-full bg-black" label={ar?v.ar:v.en} src={`/gallery/videos/${v.file}.mp4`}/><figcaption className="mt-2 text-sm">{ar?v.ar:v.en}</figcaption></figure>)}</div>}
 <dialog ref={dialog} onClose={onClose} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();move(e.key==="ArrowRight"?(ar?-1:1):(ar?1:-1));}}} className="awaed-gallery-dialog" aria-label={ar?"عرض الصورة":"Image viewer"}>
 {active!==null&&images[active]&&<><button type="button" onClick={close} className="awaed-button awaed-button-glass mb-3">{ar?"إغلاق":"Close"}</button><img src={images[active].src} alt={images[active].name+" "+(active+1)} draggable={false} onTouchStart={event=>{const p=event.touches[0];touch.current=event.touches.length===1?{x:p.clientX,y:p.clientY}:null;}} onTouchCancel={()=>{touch.current=null;}} onTouchEnd={event=>{const start=touch.current;touch.current=null;const p=event.changedTouches[0];if(!start||!p||event.touches.length)return;const dx=p.clientX-start.x,dy=p.clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?(ar?-1:1):(ar?1:-1));}} className="awaed-gallery-full-image mx-auto max-h-[calc(100dvh-12rem)] max-w-full object-contain"/><div className="mt-3 flex items-center justify-between"><button type="button" onClick={()=>move(-1)} className="awaed-button awaed-button-glass">{ar?"السابق":"Previous"}</button><span aria-live="polite" className="text-sm tabular-nums">{active+1} / {images.length}</span><button type="button" onClick={()=>move(1)} className="awaed-button awaed-button-glass">{ar?"التالي":"Next"}</button></div></>}
 </dialog></section>;
}
