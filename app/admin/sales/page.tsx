import {getDohaPreviewEstimates} from "@/lib/doha-preview-estimates";
import Link from "next/link";
import { requireSales } from "@/lib/supabase/sales-auth";
import { signOut } from "../actions";
import { getPublicPlan } from "@/lib/public-plan";
import { createQuote } from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"عروض أسعار عوايد العقارية",robots:{index:false,follow:false}};
export default async function Sales(){
 const {supabase,isAdmin}=await requireSales();
 const [{parcels},{data,error}]=await Promise.all([getPublicPlan(),supabase.from("project_content").select("key,updated_at").like("key","sales-quote:%").order("updated_at",{ascending:false}).limit(100)]);
 const estimates=await getDohaPreviewEstimates(true);
 const plots=parcels.filter(p=>p.status==="available"&&p.geometry&&p.price!==null&&p.price>0&&p.area_m2>0);
 const demo=(estimates??[]).filter(p=>p.priceHalalas>0).map(p=>({id:"preview-"+p.number,project_key:"doha-hills",plot_number:p.number,block_number:p.block,price:p.priceHalalas/100}));
 const choices=[...plots,...demo];
 return <main dir="rtl" className="mx-auto max-w-4xl space-y-5 p-5">{isAdmin&&<Link href="/admin">العودة للإدارة</Link>}<form action={signOut}><button className="rounded border p-2">تسجيل الخروج</button></form><h1 className="text-3xl font-bold">بوابة عروض الأسعار</h1>{isAdmin&&<Link href="/admin/invitations" className="inline-block rounded-lg border p-3">إدارة حسابات الموظفين</Link>}<form action={createQuote} className="space-y-4 rounded-xl border p-5"><h2 className="font-bold">إنشاء عرض سعر</h2><p>القطع المعتمدة متاحة للعروض الرسمية، والقطع التجريبية للعروض غير الصالحة للبيع.</p><div className="max-h-96 overflow-auto">{choices.map(p=><label key={p.id} className="flex gap-3 border-b p-3"><input type="checkbox" name="plot" value={p.id}/>{p.id.startsWith("preview-")?"تجريبي — الدوحة هيلز":p.project_key} · قطعة {p.plot_number} · بلك {p.block_number} · {p.price?.toLocaleString("ar-SA")} ر.س</label>)}</div>{!choices.length&&<p>لا توجد قطع معتمدة متاحة للتسعير.</p>}<label className="block">اسم العميل <input name="customer" required maxLength={120} className="block w-full rounded border p-2"/></label><label className="block">رقم جوال العميل <input name="phone" type="tel" autoComplete="tel" required maxLength={20} className="block w-full rounded border p-2" dir="ltr"/></label><label>صلاحية العرض بالأيام <input type="number" name="days" min="1" max="90" defaultValue="7" required className="border p-2"/></label><button disabled={!choices.length} className="block rounded-lg bg-[#042A46] p-3 text-white disabled:opacity-50">إصدار العرض</button></form><h2 className="font-bold">العروض السابقة</h2>{error&&<p>تعذر تحميل السجل</p>}{data?.map(r=><Link className="block rounded border p-3" key={r.key} href={"/admin/sales/"+r.key.slice(12)}>{r.key.slice(12)} · {r.updated_at}</Link>)}</main>;
}
