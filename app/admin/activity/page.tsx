import {requireAdmin} from "@/lib/supabase/admin";
export const dynamic="force-dynamic";
export const metadata={title:"عوايد | نشاط الفريق",robots:{index:false,follow:false}};
const labels:Record<string,string>={customer_requests:"رغبات الشراء",inquiries:"الاستفسارات",plots:"القطع",project_content:"السجل والعروض والمحتوى",offers:"العروض",services:"الخدمات",guest_invitations:"الدعوات"};
export default async function ActivityPage(){
 const {supabase}=await requireAdmin();
 const {data,error}=await supabase.from("staff_activity_events").select("id,actor_id,table_name,record_ref,action,created_at").order("id",{ascending:false}).limit(100);
 const ids=[...new Set((data??[]).map(r=>r.actor_id).filter(Boolean))];
 const staff=ids.length?await supabase.from("sales_members").select("user_id,name").in("user_id",ids):{data:[]};
 const names=new Map((staff.data??[]).map(r=>[r.user_id,r.name]));
 return <main className="mx-auto max-w-4xl space-y-4 p-5 text-[#042A46]"><h1 className="text-2xl font-bold">نشاط فريق عوايد</h1><p>آخر 100 إضافة أو تعديل أو حذف موثق باسم حساب الموظف. لا تُعرض بيانات العملاء في سجل الإشعارات.</p><a className="underline" href="/admin/activity">تحديث السجل</a>{error?<p role="alert">تعذر تحميل السجل.</p>:<div className="space-y-2">{(data??[]).map(r=><article className="rounded-lg border bg-white p-3" key={r.id}><strong>{r.action==="INSERT"?"إضافة":r.action==="UPDATE"?"تعديل":"حذف"} · {labels[r.table_name]??r.table_name}</strong><p className="text-sm">{names.get(r.actor_id)??"حساب إداري"} · {new Date(r.created_at).toLocaleString("ar-SA",{timeZone:"Asia/Riyadh"})}</p></article>)}</div>}</main>;
}
