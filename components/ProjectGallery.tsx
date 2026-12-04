"use client";
import {useState,useRef,useEffect} from "react";
import albums from "@/data/gallery-draft.json";
const projectVideos: Record<string,{file:string;ar:string;en:string}[]> = {"doha": [{"file": "doha-site", "ar": "\u062c\u0648\u0644\u0629 \u0641\u064a \u0627\u0644\u0645\u0648\u0642\u0639", "en": "Site tour"}, {"file": "doha-concept", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0633\u062a\u0642\u0628\u0644\u064a", "en": "Future concept"}], "albashayer": [{"file": "albashayer-building", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0628\u0646\u0649 \u0627\u0644\u0628\u0634\u0627\u0626\u0631", "en": "Al Bashayer building concept"}, {"file": "albashayer-station", "ar": "\u062a\u0635\u0648\u0631 \u0645\u062d\u0637\u0629 \u0627\u0644\u0628\u0634\u0627\u0626\u0631", "en": "Al Bashayer station concept"}], "dhahban": [{"file": "dhahban", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0639\u0645\u0627\u0631\u064a", "en": "Architectural concept"}], "riwa-1": [{"file": "riwa-site", "ar": "\u0644\u0642\u0637\u0627\u062a \u0645\u0634\u062a\u0631\u0643\u0629 \u0644\u0645\u0648\u0642\u0639 \u0631\u0648\u0627\u0621", "en": "Shared Riwa site footage"}, {"file": "riwa-concept", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0633\u062a\u0642\u0628\u0644\u064a \u0645\u0634\u062a\u0631\u0643 \u0644\u0631\u0648\u0627\u0621", "en": "Shared Riwa future concept"}], "riwa-2": [{"file": "riwa-concept", "ar": "\u062a\u0635\u0648\u0631 \u0645\u0633\u062a\u0642\u0628\u0644\u064a \u0645\u0634\u062a\u0631\u0643 \u0644\u0631\u0648\u0627\u0621", "en": "Shared Riwa future concept"}, {"file": "riwa-site", "ar": "\u0644\u0642\u0637\u0627\u062a \u0645\u0634\u062a\u0631\u0643\u0629 \u0644\u0645\u0648\u0642\u0639 \u0631\u0648\u0627\u0621", "en": "Shared Riwa site footage"}]};
export function ProjectGallery({locale,project}:{locale:"ar"|"en";project?:string}) {
 const Heading=project?"h2":"h1";
 const ar=locale==="ar";
 const [selected,setSelected]=useState(project??"all");
 const [media,setMedia]=useState<"all"|"photos"|"videos">("all");
 const [limit,setLimit]=useState(12);
 const [active,setActive]=useState<number|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const visibleAlbums=project?albums.filter(a=>a.id===project):albums;
 const chosen=visibleAlbums.filter(album=>selected==="all"||album.id===selected);
 const images=[...new Map(chosen.flatMap(album=>album.images.map(src=>[src,{src,name:ar?album.ar:album.en}] as const))).values()];
 const videos=[...new Map(chosen.flatMap(album=>(projectVideos[album.id]??[]).map(video=>[video.file,video] as const))).values()];
 useEffect(()=>{if(active!==null&&!dialog.current?.open)dialog.current?.showModal();},[active]);
 const close=()=>{dialog.current?.close();setActive(null);};
 const move=(delta:number)=>setActive(i=>i===null?null:(i+delta+images.length)%images.length);
 return <section className="mx-auto max-w-[1600px] px-5 py-16 sm:px-12" dir={ar?"rtl":"ltr"}>
 <Heading className="text-4xl font-light text-[#042A46]">{ar?"معرض مشاريع عوايد العقارية":"Awaed Real Estate Gallery"}</Heading>
 {!project&&<div className="my-8 flex flex-wrap gap-3">{[{id:"all",ar:"جميع المشاريع",en:"All projects"},...visibleAlbums].map(a=><button key={a.id} type="button" aria-pressed={selected===a.id} onClick={()=>{setSelected(a.id);setLimit(12);}} className={"border px-5 py-3 "+(selected===a.id?"bg-[#042A46] text-white":"text-[#042A46]")}>{ar?a.ar:a.en}</button>)}</div>}
 <div className="my-5 flex flex-wrap gap-2" aria-label={ar?"نوع الوسائط":"Media type"}>{(["all","photos","videos"] as const).map((type,index)=><button key={type} type="button" aria-pressed={media===type} onClick={()=>setMedia(type)} className="rounded-full border px-4 py-2 text-sm aria-pressed:bg-ink aria-pressed:text-white">{(ar?["الكل","الصور","الفيديوهات"]:["All media","Photos","Videos"])[index]}</button>)}</div>
 <p className="mb-6 text-sm">{ar?"صور ومشاهد من المشروع، تشمل تصاميم مستقبلية توضيحية.":"Project imagery includes illustrative future concepts."}</p>
 {media!=="videos"&&<><div data-testid="gallery-images" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{images.slice(0,limit).map(({src,name},i)=><button type="button" key={src} onClick={()=>setActive(i)} className="aspect-[4/3] overflow-hidden bg-[#F5F2ED] focus-visible:outline-2"><img src={src.replace(/([^/]+)\.[^.]+$/, "thumbs/$1.webp")} loading="lazy" decoding="async" alt={name+" "+(i+1)} className="h-full w-full object-cover"/></button>)}</div>
 {limit<images.length&&<button type="button" onClick={()=>setLimit(n=>n+12)} className="mt-8 border px-6 py-3">{ar?"عرض المزيد":"Show more"}</button>}</>}
 {media!=="photos"&&<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{videos.map(v=><figure key={v.file}><video controls playsInline preload="none" poster={`/gallery/videos/${v.file}.webp`} className="aspect-video w-full bg-black" aria-label={ar?v.ar:v.en} src={`/gallery/videos/${v.file}.mp4`}/><figcaption className="mt-2 text-sm">{ar?v.ar:v.en}</figcaption></figure>)}</div>}
 <dialog ref={dialog} onClose={()=>setActive(null)} onKeyDown={e=>{if(e.key==="ArrowRight")move(ar?-1:1);if(e.key==="ArrowLeft")move(ar?1:-1);}} className="m-auto max-h-[95dvh] w-[95vw] max-w-6xl bg-[#042A46] p-4 text-white backdrop:bg-black/80" aria-label={ar?"عرض الصورة":"Image viewer"}>
 {active!==null&&images[active]&&<><button type="button" onClick={close} className="mb-3 px-4 py-2">{ar?"إغلاق":"Close"}</button><img src={images[active].src} alt={images[active].name+" "+(active+1)} className="mx-auto max-h-[75dvh] max-w-full object-contain"/><div className="mt-3 flex items-center justify-between"><button type="button" onClick={()=>move(-1)} className="p-3">{ar?"السابق":"Previous"}</button><span>{active+1} / {images.length}</span><button type="button" onClick={()=>move(1)} className="p-3">{ar?"التالي":"Next"}</button></div></>}
 </dialog></section>;
}
