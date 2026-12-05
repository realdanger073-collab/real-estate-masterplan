import type { Metadata } from "next";
import Link from "next/link";
import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminMutationForm, AdminSubmitButton, CopyValueButton } from "@/components/AdminActionButtons";
import { requireAdmin } from "@/lib/supabase/admin";
import { campaignTargets, campaignPlatforms, campaignDate, campaignCodePattern } from "@/lib/marketing-model";
import { marketingEnabled } from "@/lib/marketing-server";
import { getSiteUrl } from "@/lib/site-url";
import { signOut } from "../actions";
import { createMarketingLink,toggleMarketingLink } from "./actions";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"الحملات التسويقية",robots:{index:false,follow:false}};
const number=new Intl.NumberFormat("ar-SA");
const input="block w-full rounded-lg border border-stone p-2";
const submit="rounded-lg bg-ink px-4 py-2 font-semibold text-white";
const metrics=[["visits","مرات الدخول من الرابط"],["unique_visitors","زوار فريدون"],["customers","عملاء مسجلون فريدون"],["interests","رغبات شراء"],["inquiries","استفسارات"],["partnerships","طلبات شراكة"],["whatsapp","نقرات واتساب"],["calls","نقرات اتصال"]] as const;
type Stats={code:string;label:string;platform:keyof typeof campaignPlatforms;target:keyof typeof campaignTargets;active:boolean;created_at:string} & Record<(typeof metrics)[number][0],number>;
const param=(v:unknown)=>typeof v==="string"?v:"";
export default async function MarketingPage({searchParams}:{searchParams:Promise<{from?:string;to?:string;platform?:string;q?:string;page?:string;detail?:string}>}){
  const {supabase,user}=await requireAdmin();
  const enabled=marketingEnabled();
  const p=await searchParams;
  const from=campaignDate(p.from),to=campaignDate(p.to);
  const until=to?new Date(to.getTime()+86400000):null;
  const valid=(!p.from||!!from)&&(!p.to||!!to)&&(!from||!until||from<until);
  const platform=param(p.platform);
  const q=param(p.q).trim().slice(0,120);
  const page=Math.max(1,Math.min(100000,Math.floor(Number(param(p.page))||1)));
  const pageSize=20;
  const detail=param(p.detail);
  let rows:Stats[]=[],total=0,failed=false;
  let leads:{id:string;kind:string;lead_id:string;project:string|null;created_at:string}[]=[];
  let leadsFailed=false;
  if(enabled&&valid){
    let query=supabase.rpc("marketing_stats",{p_from:from?.toISOString()??null,p_until:until?.toISOString()??null},{count:"exact"});
    if(Object.hasOwn(campaignPlatforms,platform))query=query.eq("platform",platform);
    if(q)query=query.ilike("label","%"+q.replace(/[\\%_]/g,c=>"\\"+c)+"%");
    const result=await query.order("created_at",{ascending:false}).order("code").range((page-1)*pageSize,page*pageSize-1);
    failed=!!result.error;rows=(result.data??[]) as Stats[];total=result.count??0;
    if(campaignCodePattern.test(detail)){
      let l=supabase.from("marketing_events").select("id,kind,lead_id,project,created_at").eq("code",detail).not("lead_id","is",null);
      if(from)l=l.gte("created_at",from.toISOString());
      if(until)l=l.lt("created_at",until.toISOString());
      const result=await l.order("created_at",{ascending:false}).limit(50);
      leadsFailed=!!result.error;leads=result.data??[];
    }
  }
  const link=(next:number,extra:Record<string,string>={})=>{
    const s=new URLSearchParams();
    for(const [key,value] of Object.entries({from:param(p.from),to:param(p.to),platform,q,page:String(next),...extra}))if(value)s.set(key,value);
    return "/admin/marketing?"+s.toString();
  };
  return <AdminWorkspace section="marketing" email={user.email} signOut={signOut}>
    {!enabled?<p role="status" className="rounded-lg border bg-white p-5">نظام الحملات غير مفعّل في هذه البيئة. يلزم اعتماد الإعدادات وملف قاعدة البيانات أولًا.</p>:<div className="space-y-6">
      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-bold">إنشاء رابط تسويقي</h2><p className="my-2 text-sm text-ink-soft">اسم المؤثر خاص بالإدارة. الجمهور يرى Awaed Real ورمزًا عشوائيًا فقط.</p>
        <AdminMutationForm action={createMarketingLink} resetOnSuccess className="grid items-end gap-3 md:grid-cols-4">
          <label>اسم المؤثر / الحملة<input name="label" required maxLength={120} className={input}/></label>
          <label>المنصة<select name="platform" className={input}>{Object.entries(campaignPlatforms).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
          <label>وجهة الرابط<select name="target" className={input}>{Object.entries(campaignTargets).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
          <AdminSubmitButton label="إنشاء رابط" className={submit}/>
        </AdminMutationForm>
      </section>
      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-bold">إحصائيات الحملات</h2>
        <p className="my-2 text-sm text-ink-soft">مرات الدخول من الرابط بعد الموافقة، والزائر الفريد متصفح وليس شخصًا مؤكدًا. العميل الفريد رقم جوال موحّد لكل رابط، وليس عملية بيع. نقرات الاتصال وواتساب لا تعني إتمام المحادثة.</p>
        <form method="get" className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label>من<input type="date" name="from" defaultValue={param(p.from)} className={input}/></label>
          <label>إلى (شامل)<input type="date" name="to" defaultValue={param(p.to)} className={input}/></label>
          <label>المنصة<select name="platform" defaultValue={platform} className={input}><option value="">الكل</option>{Object.entries(campaignPlatforms).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
          <label>بحث المؤثر<input name="q" defaultValue={q} maxLength={120} className={input}/></label>
          <button className={submit}>عرض النتائج</button>
        </form>
        <p className="mt-2 text-xs text-ink-soft">التواريخ بتوقيت الرياض. بدون تاريخ يعرض كل الفترات.</p>
      </section>
      {!valid?<p role="alert">نطاق التاريخ غير صالح.</p>:failed?<p role="alert">تعذر تحميل الإحصائيات. تحقق من إعدادات النظام.</p>:<>
        {!rows.length&&<p>لا توجد حملات مطابقة.</p>}
        {rows.map(r=><article key={r.code} className="rounded-xl border bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-xl font-bold">{r.label}</h3><p className="text-sm">{campaignPlatforms[r.platform]} · {campaignTargets[r.target]} · {r.active?"نشط":"متوقف"}</p></div>
            <AdminMutationForm action={toggleMarketingLink}><input type="hidden" name="code" value={r.code}/><input type="hidden" name="active" value={String(!r.active)}/><AdminSubmitButton label={r.active?"إيقاف الرابط":"تفعيل الرابط"} className="rounded border px-3 py-2"/></AdminMutationForm></div>
          <div className="my-3 flex flex-wrap items-center gap-2"><code dir="ltr" className="break-all rounded bg-stone/40 p-2">{getSiteUrl()+"/r/"+r.code}</code><CopyValueButton label="الرابط" value={getSiteUrl()+"/r/"+r.code}/></div>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{metrics.map(([k,label])=><div key={k} className="rounded-lg border p-3"><dt className="text-sm text-ink-soft">{label}</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{number.format(Number(r[k]))}</dd></div>)}</dl>
          <Link href={link(page,{detail:r.code})} className="mt-3 inline-block underline">عرض مصادر الطلبات المرتبطة</Link>
        </article>)}
        <nav aria-label="صفحات الحملات" className="flex items-center gap-4">{page>1&&<Link href={link(page-1)}>السابق</Link>}<span>صفحة {page} · {total} حملة</span>{page*pageSize<total&&<Link href={link(page+1)}>التالي</Link>}</nav>
        {campaignCodePattern.test(detail)&&<section className="rounded-xl border bg-white p-5"><h2 className="text-xl font-bold">آخر 50 طلبًا مرتبطًا بالرابط <span dir="ltr">{detail}</span></h2>{leadsFailed?<p role="alert">تعذر تحميل الطلبات.</p>:!leads.length?<p>لا توجد طلبات مرتبطة في الفترة.</p>:<ul className="divide-y">{leads.map(l=><li key={l.id} className="py-3 break-all text-sm">{({inquiry:"استفسار",interest:"رغبة شراء",partnership:"شراكة"} as Record<string,string>)[l.kind]} · {l.project??"—"} · <span dir="ltr">{l.lead_id}</span> · {new Date(l.created_at).toLocaleString("ar-SA",{timeZone:"Asia/Riyadh"})}{l.kind!=="inquiry"&&<Link className="mr-2 underline" href={`/admin/${l.kind==="interest"?"purchase-interest":"partnerships"}?id=${l.lead_id}`}>فتح الطلب</Link>}</li>)}</ul>}</section>}
      </>}
    </div>}
  </AdminWorkspace>;
}
