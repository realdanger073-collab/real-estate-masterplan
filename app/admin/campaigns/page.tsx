import { campaignPublicPath } from "@/lib/campaign-short-links";
import { notFound } from "next/navigation";
import qrcode from "qrcode-generator";
import {AdminWorkspace} from "@/components/AdminWorkspace";
import {CopyValueButton} from "@/components/AdminActionButtons";
import {requireAdmin} from "@/lib/supabase/admin";
import {signOut} from "../actions";
import {campaignPreviewEnabled} from "@/lib/marketing-server";
import {approvedSnapchatAdAccount,destinations,platforms,campaignMetrics} from "@/lib/marketing-policy";
import {getCampaignReport,type CampaignReport} from "@/lib/marketing-report";
import {getSiteUrl} from "@/lib/site-url";
import {saveCampaign} from "./actions";
export const dynamic="force-dynamic";
const field="block w-full rounded-lg border px-3 py-2";
function Editor({row}:{row?:CampaignReport}){
 return <form action={saveCampaign} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
 {row&&<input type="hidden" name="id" value={row.id}/>}
 <label>اسم المؤثر<input required name="influencer" minLength={2} maxLength={120} defaultValue={row?.influencer??""} className={field}/></label>
 <label>المنصة<select name="platform" defaultValue={row?.platform??"snapchat"} className={field}>{Object.entries(platforms).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
 <label>صفحة الوصول<select name="destination" defaultValue={row?.destination??"/doha"} className={field}>{Object.entries(destinations).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
 <label>التكلفة (ريال)<input type="number" min="0" max="9999999999.99" step="0.01" required name="cost" defaultValue={row?.cost_sar??0} className={field}/></label>
 <label>موعد الإعلان<input type="date" name="date" defaultValue={row?.scheduled_on??""} className={field}/></label>
 <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={row?.active??false}/> الرابط نشط</label>
 <button className="rounded-lg bg-ink px-4 py-2 font-bold text-white">{row?"حفظ التعديلات":"إنشاء رابط وQR"}</button>
 </form>;
}
export default async function CampaignsPage({searchParams}:{searchParams:Promise<{result?:string;sort?:string}>}){
 const {supabase,user}=await requireAdmin();if(!campaignPreviewEnabled())notFound();
 const {result,sort}=await searchParams;
 let rows:CampaignReport[]=[];let failed=false;
 try{rows=await getCampaignReport(supabase);}catch{failed=true;}
 if(sort==="visitors")rows.sort((a,b)=>b.visitors-a.visitors);
 if(sort==="converted")rows.sort((a,b)=>b.converted-a.converted);
 if(sort==="cost")rows.sort((a,b)=>(campaignMetrics(a.cost_sar,a.visitors,a.converted).costPerLead??Infinity)-(campaignMetrics(b.cost_sar,b.visitors,b.converted).costPerLead??Infinity));
 const total=rows.reduce((s,r)=>({visitors:s.visitors+Number(r.visitors),converted:s.converted+Number(r.converted),cost:s.cost+Number(r.cost_sar)}),{visitors:0,converted:0,cost:0});
 const missingCosts=rows.filter(r=>r.active&&Number(r.cost_sar)===0).length;
 const fmt=(n:number|null)=>n===null?"—":Number(n).toLocaleString("ar-SA",{maximumFractionDigits:2});
 return <AdminWorkspace section="marketing" email={user.email} signOut={signOut}>
 <div className="space-y-5"><p className="text-sm">إحصاءات تراكمية للمتصفحات التي وافقت على القياس. الزائر الفريد تقديري لكل حملة خلال صلاحية الكوكي، وليس شخصًا مؤكدًا. التحويل هو متصفح أرسل طلبًا واحدًا على الأقل، وليس عملية بيع. موعد الإعلان للتخطيط وليس مؤقت تشغيل تلقائي. الحساب الإعلاني المعتمد لتقارير سناب شات هو «{approvedSnapchatAdAccount.name}» فقط (منفصل عن حساب التواصل العام @awaedreal ودون تشغيل حملات تلقائيًا).</p>
 {result&&<p role="status" className="rounded border bg-white p-3">{result==="saved"?"تم حفظ الحملة":result==="invalid"?"راجع البيانات المدخلة":"تعذر حفظ الحملة"}</p>}
 <section className="rounded-2xl bg-ink p-5 text-white sm:p-7"><p className="text-xs font-semibold text-white/75">مركز التسويق · عوايد العقارية</p><h2 className="mt-2 text-2xl font-bold">أداء الحملات والمؤثرين</h2><p className="mt-2 text-sm text-white/80">تابع أداء الروابط والطلبات المسجلة، وراجع تكاليف الحملات قبل تقييم العائد.</p><div className="mt-4 flex flex-wrap gap-2"><a href="/admin/clients" className="rounded-lg bg-brass px-4 py-2 font-bold text-ink">سجل العملاء</a><a href="/admin/purchase-interest" className="rounded-lg border border-white/40 px-4 py-2 font-semibold">رغبات الشراء</a><a href="/admin/campaigns" className="rounded-lg border border-white/40 px-4 py-2 font-semibold">تحديث البيانات</a></div></section>
 <details className="rounded-xl border bg-white p-4"><summary className="cursor-pointer text-lg font-bold">إضافة مؤثر أو حملة</summary><div className="mt-4"><Editor/></div></details>
 {failed?<p role="alert">تعذر تحميل التقارير. لم تُحتسب بيانات ناقصة.</p>:<>
 {missingCosts>0&&<p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">تكاليف {fmt(missingCosts)} من الحملات النشطة مسجلة بصفر؛ تحقق من إدخال التكاليف الفعلية قبل اعتماد تكلفة العميل أو العائد. الزيارات هنا تخص المتصفحات الموافقة على القياس فقط.</p>}
 <section aria-label="مؤشرات المتابعة" className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[["الروابط النشطة",rows.filter(r=>r.active).length],["روابط بلا زيارات مسجلة",rows.filter(r=>r.active&&Number(r.visitors)===0).length],["واتساب (متصفحات)",rows.reduce((s,r)=>s+Number(r.whatsapp),0)],["اتصال (متصفحات)",rows.reduce((s,r)=>s+Number(r.phone),0)]].map(([label,value])=><div key={String(label)} className="rounded-xl border bg-white p-4"><p className="text-xs text-ink-soft">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums">{fmt(Number(value))}</p></div>)}</section>
 <div className="grid gap-3 sm:grid-cols-4">{[["متصفحات الحملات",fmt(total.visitors)],["متصفحات أرسلت طلبًا",fmt(total.converted)],["التكاليف المدخلة",fmt(total.cost)+" ر.س"],["تكلفة العميل المحتمل",fmt(missingCosts>0?null:campaignMetrics(total.cost,total.visitors,total.converted).costPerLead)]].map(([label,value])=><div key={label} className="rounded-xl border bg-white p-4"><p className="text-sm text-ink-soft">{label}</p><strong className="text-2xl tabular-nums">{value}</strong></div>)}</div>
 <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-xl">مقارنة المؤثرين</h2><form method="get" className="flex gap-2"><select name="sort" defaultValue={sort??""} className="rounded border p-2"><option value="">الأحدث</option><option value="visitors">الأكثر زيارة</option><option value="converted">الأكثر تحويلًا</option><option value="cost">أقل تكلفة للعميل</option></select><button className="rounded border bg-white px-3">ترتيب</button></form><a href="/admin/campaigns/export" className="rounded-lg bg-ink px-4 py-2 text-white">تصدير Excel</a></div>
 {!rows.length&&<p className="rounded border bg-white p-5">لا توجد حملات. أضف أول مؤثر.</p>}
 {rows.map(row=>{const url=getSiteUrl()+campaignPublicPath(row.code);const qr=qrcode(0,"M");qr.addData(url);qr.make();const image=qr.createDataURL(4,16);const m=campaignMetrics(row.cost_sar,row.visitors,row.converted);return <article key={row.id} className="space-y-3 rounded-xl border bg-white p-4">
 <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-lg">{row.influencer} — {platforms[row.platform]}</h3><span className="text-sm">{row.active?"نشط":"متوقف"} · {row.scheduled_on??"دون موعد"}</span></div>
 <div className="flex flex-wrap items-center gap-4"><a href={image} download={row.code+".gif"}><img src={image} width={132} height={132} alt={"QR "+row.influencer}/></a><div className="min-w-0"><a href={url} className="break-all underline" dir="ltr">{url}</a><div className="flex flex-wrap gap-3 mt-2"><CopyValueButton label="رابط المؤثر" value={url}/><a className="underline" href={image} download={row.code+".gif"}>حفظ QR</a></div></div></div>
 <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">{[["الزيارات الفريدة",row.visitors],["واتساب (متصفحات)",row.whatsapp],["اتصال (متصفحات)",row.phone],["الاستفسارات",row.inquiries],["طلبات العملاء",row.requests],["المتحولون",row.converted],["معدل التحويل %",m.conversion],["تكلفة العميل (ر.س)",m.costPerLead]].map(([label,value])=><div key={String(label)} className="rounded bg-stone/30 p-3"><dt>{label}</dt><dd className="font-bold text-xl">{fmt(value===null?null:Number(value))}</dd></div>)}</dl>
 <details><summary className="cursor-pointer font-semibold">تعديل بيانات الحملة</summary><div className="mt-4"><Editor row={row}/></div></details></article>})}</>}</div></AdminWorkspace>;
}
