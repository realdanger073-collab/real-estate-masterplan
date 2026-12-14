"use client";
import {useEffect,useRef,useState} from "react";
import dynamic from "next/dynamic";
import {saveOpeningDraft,submitOpeningDraft,type OpeningDraft} from "./actions";
import {parcelStatuses,type ParcelStatus} from "@/lib/parcel-plan";
import type {DohaPlot} from "@/lib/doha-residential";
const OpeningMap=dynamic(()=>import("@/components/DohaGeoPlan").then(m=>m.DohaGeoPlan),{ssr:false,loading:()=> <div className="aspect-square bg-[#F7F3E9]" aria-busy="true"/>});
type Row=OpeningDraft&{state:"empty"|"pending"|"saved"|"error"|"stale"|"submitted"};
type MapItem={plot:DohaPlot;color:string;status:ParcelStatus};
function normalizedPhone(s:string){return s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[\s().-]/g,"");}
function valid(row:Row){return row.name.trim().length>=2&&/^[+]?[0-9]{10,15}$/.test(normalizedPhone(row.phone));}
function nonempty(row:Row){return !!(row.name||row.phone||row.notes);}
export function OpeningDesk({initial,unavailable,mapItems}:{initial:OpeningDraft[];unavailable:boolean;mapItems:MapItem[]}){
 const [rows,setRows]=useState<Row[]>(initial.map(d=>({...d,state:"saved"})));
 const latest=useRef(rows);
 const timers=useRef(new Map<string,ReturnType<typeof setTimeout>>());
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[selected,setSelected]=useState<number|null>(null),[mapError,setMapError]=useState(false);
 const selectedItem=mapItems.find(x=>x.plot.number===selected);
 function update(fn:(old:Row[])=>Row[]){const next=fn(latest.current);latest.current=next;setRows(next);}
 function add(){update(old=>[...old,{id:crypto.randomUUID(),name:"",phone:"",notes:"",revision:0,state:"empty"}]);}
 useEffect(()=>{if(!latest.current.length)add();},[]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(latest.current.some(r=>r.state==="pending"||r.state==="error"||r.state==="stale")){e.preventDefault();e.returnValue="";}};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[]);
 async function persist(row:Row){
  try{
   const result=await saveOpeningDraft(row);
   update(old=>old.map(r=>r.id===row.id&&r.revision===row.revision&&r.state!=="submitted"?{...r,state:result==="saved"?"saved":result==="submitted"?"submitted":result==="stale"?"stale":"error"}:r));
  }catch{update(old=>old.map(r=>r.id===row.id&&r.revision===row.revision?{...r,state:"error"}:r));}
 }
 function change(id:string,key:"name"|"phone"|"notes",value:string){
  const old=latest.current.find(r=>r.id===id);if(!old||busy||old.state==="submitted"||old.state==="stale")return;
  const next:Row={...old,[key]:value,revision:old.revision+1,state:"pending"};
  update(all=>all.map(r=>r.id===id?next:r));
  clearTimeout(timers.current.get(id));
  timers.current.set(id,setTimeout(()=>{timers.current.delete(id);void persist(next);},350));
 }
 async function send(){
  if(busy||unavailable)return;setBusy(true);setNotice("");
  const batch=latest.current.filter(r=>r.state!=="submitted"&&nonempty(r));
  let sent=0,invalid=0,failed=0;
  try{for(const row of batch){
    clearTimeout(timers.current.get(row.id));timers.current.delete(row.id);
    if(row.state==="stale"){failed++;continue;}
    if(!valid(row)){invalid++;await persist(row);continue;}
    try{const result=await submitOpeningDraft(row);if(result==="submitted"){sent++;update(old=>old.map(r=>r.id===row.id?{...r,name:"",phone:"",notes:"",state:"submitted"}:r));}else{failed++;update(old=>old.map(r=>r.id===row.id?{...r,state:result==="stale"?"stale":"error"}:r));}}catch{failed++;update(old=>old.map(r=>r.id===row.id?{...r,state:"error"}:r));}
  }}finally{setBusy(false);setNotice("تم إرسال "+sent+" عميل. "+(invalid?"بقي "+invalid+" مسودة تحتاج استكمالًا. ":"")+(failed?"تعذر إرسال "+failed+" — راجع حالة الحفظ.":""));if(latest.current.every(r=>r.state==="submitted"))add();}
 }
 const input="mt-1 w-full rounded-lg border border-[#CCD6DE] bg-white p-3 text-[#042A46]";
 return <main dir="rtl" className="min-h-screen bg-[#F5F6F7] text-[#042A46]">
  <header className="border-b border-white/10 bg-[#042A46] px-5 py-5 text-white"><p className="text-xs font-semibold text-[#F7CE1C]">عوايد العقارية · فريق الافتتاح</p><h1 className="mt-1 text-2xl font-bold">الدوحة هيلز</h1><p className="mt-1 text-sm text-white/80">تسجيل الزوار وعرض المخطط</p></header>
  <div className="mx-auto grid max-w-screen-2xl gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:p-8">
   <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">تسجيل العملاء</h2><span className="text-sm">{rows.filter(r=>r.state==="submitted").length} تم إرسالهم</span></div>
   <p className="text-sm">احفظ بيانات الزائر بعد اطلاعه على استخدامها للتواصل بخصوص المشروع. الحفظ تلقائي؛ والإرسال بعد اكتمال الاسم والجوال.</p>
   {unavailable&&<p role="alert" className="rounded border border-red-300 bg-white p-4 text-red-800">خدمة المسودات غير متاحة حاليًا. لا تدخل بيانات العملاء حتى تعمل الخدمة.</p>}
   {!unavailable&&<><fieldset disabled={busy} className="space-y-3">{rows.filter(r=>r.state!=="submitted").map((row,i)=><article key={row.id} className="space-y-3 rounded-xl border border-[#DEE4E8] bg-white p-4">
    <div className="flex items-center justify-between"><h3 className="font-bold">عميل {i+1}</h3><span role="status" className={row.state==="error"||row.state==="stale"?"text-sm text-red-700":"text-sm text-[#365D4C]"}>{({empty:"جديد",pending:"جارٍ حفظ المسودة…",saved:"مسودة محفوظة",error:"لم تُحفظ — أعد المحاولة",stale:"تعارض نسخة — حدّث الصفحة بعد مراجعة بياناتك",submitted:"تم الإرسال"})[row.state]}</span></div>
    <label className="block text-sm font-semibold">اسم العميل<input autoComplete="off" maxLength={120} className={input} value={row.name} onChange={e=>change(row.id,"name",e.target.value)}/></label>
    <label className="block text-sm font-semibold">رقم الجوال<input type="tel" inputMode="tel" dir="ltr" autoComplete="off" maxLength={40} className={input} value={row.phone} aria-invalid={!!row.phone&&!/^[+]?[0-9]{10,15}$/.test(normalizedPhone(row.phone))} onChange={e=>change(row.id,"phone",e.target.value)}/></label>
    {row.phone&&!/^[+]?[0-9]{10,15}$/.test(normalizedPhone(row.phone))&&<p role="alert" className="text-sm font-semibold text-amber-800">رقم الجوال غير مكتمل أو غير صحيح؛ يلزم 10 أرقام على الأقل. تُحفظ المسودة دون إرسال.</p>}
    <label className="block text-sm font-semibold">ملاحظات<textarea rows={2} maxLength={1000} className={input} value={row.notes} onChange={e=>change(row.id,"notes",e.target.value)}/></label>
    {row.state==="error"&&<button type="button" className="underline" onClick={()=>void persist(row)}>إعادة محاولة الحفظ</button>}
   </article>)}</fieldset><button type="button" disabled={busy} onClick={add} className="w-full rounded-lg border border-[#042A46] p-3 font-bold">+ إضافة عميل آخر</button>
   <button type="button" disabled={busy} onClick={()=>void send()} className="w-full rounded-lg bg-[#042A46] p-4 font-bold text-white disabled:opacity-50">{busy?"جارٍ الإرسال…":"إرسال إلى إدارة العملاء"}</button><p role="status" className="text-sm">{notice}</p></>}
   </section>
   <section className="self-start overflow-hidden rounded-xl border border-[#DEE4E8] bg-white p-3 lg:sticky lg:top-4"><h2 className="mb-3 text-lg font-bold">مخطط الدوحة هيلز</h2>
   {mapError||!mapItems.length?<p role="alert" className="p-6">تعذر تحميل المخطط المحدث. حدّث الصفحة.</p>:<OpeningMap presentation items={mapItems.map(x=>({plot:x.plot,color:x.color,enabled:true,picked:x.plot.number===selected}))} onSelect={setSelected} ar fullscreen={false} toggleFullscreen={()=>{}} onUnavailable={()=>setMapError(true)}/>}
   <div className="flex flex-wrap gap-3 p-3 text-xs">{Object.entries(parcelStatuses).map(([key,value])=><span key={key} className="flex items-center gap-1"><i className="h-3 w-3 rounded-sm" style={{background:value.color}}/>{value.ar}</span>)}</div>
   {selectedItem&&<div className="rounded border p-3 text-sm">القطعة {selectedItem.plot.number} · {parcelStatuses[selectedItem.status].ar} · {selectedItem.plot.area.toLocaleString("ar-SA")} م² · {selectedItem.plot.rate.toLocaleString("ar-SA")} ريال/م²</div>}
   <p className="px-3 text-xs">المواءمة الجغرافية تقريبية وليست رفعًا مساحيًا معتمدًا.</p></section>
  </div>
 </main>;
}
