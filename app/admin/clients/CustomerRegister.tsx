import type { requireAdmin } from "@/lib/supabase/admin";
import { demandProjects, type DemandProject } from "@/lib/lead-options";
import { clientStages, type Customer } from "@/lib/customer-records";
import { ADMIN_PAGE_SIZE, adminPage, adminSearch, adminSearchFilter } from "@/lib/admin-pagination";
import {marketingSourceNames} from "@/lib/marketing-report";
import {campaignPreviewEnabled} from "@/lib/marketing-server";

const sources = {requests:"طلبات العملاء", inquiries:"الاستفسارات", manual:"سجل العملاء اليدوي"} as const;

export async function CustomerRegister({ supabase, pageParam, queryParam, sourceParam, preserve }: {
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"];
  pageParam?: string; queryParam?: string; sourceParam?: string;
  preserve?: Record<string,string|undefined>;
}) {
  const source = typeof sourceParam === "string" && Object.hasOwn(sources,sourceParam) ? sourceParam as keyof typeof sources : "requests";
  const page = adminPage(pageParam), q = adminSearch(queryParam);
  const first = (page-1)*ADMIN_PAGE_SIZE, last=page*ADMIN_PAGE_SIZE-1;
  let rows: {id:string;name:string;phone:string;project:string;plot:string;status:string}[] = [];
  let count = 0, failed = false;
  if (source === "requests") {
    let query = supabase.from("customer_requests").select("id,name,phone,project,plot_id,category,status",{count:"exact"});
    if (q) query = query.or(adminSearchFilter(q, "name", "phone"));
    const result=await query.order("created_at",{ascending:false}).order("id").range(first,last);
    failed=!!result.error; count=result.count??0;
    rows=(result.data??[]).map(c=>({id:c.id,name:c.name,phone:c.phone??"",project:c.category === "partnership" ? "شراكة عقارية" : demandProjects[c.project as DemandProject]?.ar ?? c.project ?? "غير محدد",plot:c.plot_id ? "قطعة محددة في الطلب" : "غير محددة",status:({new:"جديد",contacted:"تم التواصل",closed:"مغلق"} as Record<string,string>)[c.status]??c.status}));
  } else if(source==="inquiries") {
    let query=supabase.from("inquiries").select("id,name,phone,status,plot_id",{count:"exact"});
    if (q) query = query.or(adminSearchFilter(q, "name", "phone"));
    const result=await query.order("created_at",{ascending:false}).order("id").range(first,last);
    failed=!!result.error; count=result.count??0;
    rows=(result.data??[]).map(c=>({id:c.id,name:c.name,phone:c.phone??"",project:"استفسار",plot:c.plot_id?"قطعة محددة في الاستفسار":"غير محددة",status:({new:"جديد",contacted:"تم التواصل",closed:"مغلق"} as Record<string,string>)[c.status]??"غير محددة"}));
  } else {
    let query=supabase.from("project_content").select("key,value",{count:"exact"}).like("key","crm:%");
    if (q) query = query.or(adminSearchFilter(q, "value->>name", "value->>phone", "value->>email"));
    const result=await query.order("updated_at",{ascending:false}).order("key").range(first,last);
    failed=!!result.error; count=result.count??0;
    rows=(result.data??[]).map(({key,value})=>{const c=value as Customer;return {id:key,name:c.name,phone:c.phone,project:demandProjects[c.project as DemandProject]?.ar??c.project,plot:c.plots,status:clientStages[c.stage]??"غير محددة"};});
  }
  const showMarketing=campaignPreviewEnabled();
  const attribution=showMarketing&&source!=="manual"?await marketingSourceNames(supabase,source==="requests"?"customer_requests":"inquiries",rows.map(r=>r.id)).catch(()=>null):new Map<string,string>();
  const reference = (id: string) => source === "manual" ? id : `${source === "requests" ? "request" : "inquiry"}:${id}`;
  const preserved=Object.entries(preserve??{}).filter((entry):entry is [string,string]=>typeof entry[1]==="string"&&!!entry[1]);
  const link=(next:number)=>{const params=new URLSearchParams(preserved); params.set("registerSource",source); if(q)params.set("registerQ",q);params.set("registerPage",String(next));return "/admin/clients?"+params.toString();};
  return <section className="rounded-xl border border-stone bg-white p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">سجل العملاء الموحد</h2><a href="/admin/clients/export" className="rounded border px-3 py-2 text-sm font-semibold">تنزيل ملف بيانات العملاء (CSV)</a></div>
    <p className="my-2 text-sm text-ink-soft">مرجع للقراءة من جميع السجلات الحالية. اختر المصدر وابحث فيه. قد يتكرر العميل إذا قدم عدة طلبات.</p>
    <form method="get" className="flex flex-wrap items-end gap-3 my-3">
      {preserved.map(([key,value])=><input key={key} type="hidden" name={key} value={value}/>)}
      <label>المصدر<select name="registerSource" defaultValue={source} className="block rounded border p-2">{Object.entries(sources).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>بحث السجل<input name="registerQ" defaultValue={q} maxLength={120} className="block rounded border p-2"/></label><button className="rounded border px-4 py-2">بحث</button>
    </form>
    {failed ? <p role="alert">تعذر تحميل المصدر.</p> : <><nav aria-label="صفحات سجل العملاء" className="flex flex-wrap items-center gap-4 my-3">{page>1&&<a href={link(page-1)}>السابق</a>}<span>صفحة {page} · {count} سجل</span>{last+1<count&&<a href={link(page+1)}>التالي</a>}</nav>
    {!rows.length&&<p>لا توجد سجلات مطابقة.</p>}
    <div className="overflow-x-auto"><table className="w-full min-w-[36rem] text-sm"><thead><tr>{["الاسم","الجوال","المشروع","العقار","الحالة",...(showMarketing?["المؤثر / الحملة"]:[]),"عروض الأسعار"].map(h=><th key={h} className="p-2 text-start">{h}</th>)}</tr></thead><tbody>{rows.map(c=><tr key={c.id} className="border-t">{[c.name,c.phone,c.project,c.plot,c.status,...(showMarketing?[attribution===null?"تعذر التحقق":attribution.get(c.id)??"غير منسوب"]:[])].map((v,j)=><td key={j} className="p-2">{v||"غير محدد"}</td>)}<td className="p-2"><a className="underline" href={"/admin/sales?customer=" + encodeURIComponent(reference(c.id))}>عروض أسعار العميل</a></td></tr>)}</tbody></table></div></>}
  </section>;
}
