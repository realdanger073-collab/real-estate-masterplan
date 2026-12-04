import type { requireAdmin } from "@/lib/supabase/admin";
import { demandProjects, type DemandProject } from "@/lib/lead-options";
import { clientStages, type Customer } from "@/lib/customer-records";

export async function CustomerRegister({ supabase }: { supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"] }) {
 const [requests, inquiries, manual] = await Promise.all([
  supabase.from("customer_requests").select("id,name,phone,project,plot_id,category,status").order("created_at",{ascending:false}).limit(200),
  supabase.from("inquiries").select("id,name,phone,status,plot_id").order("created_at",{ascending:false}).limit(200),
  supabase.from("project_content").select("key,value").like("key","crm:%").limit(200)
 ]);
 const rows = [
 ...(manual.data ?? []).map(({key,value})=>{const c=value as Customer;return {id:key,name:c.name,phone:c.phone,project:demandProjects[c.project as DemandProject]?.ar ?? c.project,plot:c.plots,status:clientStages[c.stage] ?? "غير محددة"};}),
 ...(requests.data ?? []).map(c=>({id:c.id,name:c.name,phone:c.phone,project:c.category === "partnership" ? "شراكة عقارية" : demandProjects[c.project as DemandProject]?.ar ?? c.project ?? "غير محدد",plot:c.plot_id ? "قطعة محددة في الطلب" : "غير محددة",status:c.category === "partnership" ? "طلب شراكة" : "رغبة شراء"})),
 ...(inquiries.data ?? []).map(c=>({id:c.id,name:c.name,phone:c.phone,project:"استفسار",plot:c.plot_id ? "قطعة محددة في الاستفسار" : "غير محددة",status:({new:"جديد",contacted:"تم التواصل",closed:"مغلق"} as Record<string,string>)[c.status] ?? "غير محددة"}))
 ];
 return <section className="rounded-xl border border-stone bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">سجل العملاء الموحد</h2><a href="/admin/clients/export" className="rounded border px-3 py-2 text-sm font-semibold">تنزيل ملف بيانات العملاء (CSV)</a></div><p className="my-2 text-sm text-ink-soft">مرجع للقراءة من السجلات الحالية، حتى 200 سجل من كل مصدر. قد يتكرر العميل إذا قدم عدة طلبات.</p>{(requests.error || inquiries.error || manual.error) && <p role="alert">تعذر تحميل بعض المصادر.</p>}<div className="overflow-x-auto"><table className="w-full min-w-[36rem] text-sm"><thead><tr>{["الاسم","الجوال","المشروع","العقار","الحالة"].map(h=><th key={h} className="p-2 text-start">{h}</th>)}</tr></thead><tbody>{rows.map((c,i)=><tr key={c.id+":"+i} className="border-t">{[c.name,c.phone,c.project,c.plot,c.status].map((v,j)=><td key={j} className="p-2">{v || "غير محدد"}</td>)}</tr>)}</tbody></table></div></section>;
}
