import {requireSales} from "@/lib/supabase/sales-auth";
import {notFound} from "next/navigation";
import qrcode from "qrcode-generator";
import {PrintButton} from "./PrintButton";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
type Quote={id:string;customer?:string;phone?:string;issued:string;expires:string;employee:string;items:{id:string;project:string;plot:string;block:string;area:number;price:number}[];subtotal:number;brokerage:number;vat:number;transfer:number;total:number};
export default async function QuotePage({params}:{params:Promise<{id:string}>}){
 const {supabase}=await requireSales();const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))notFound();
 const {data,error}=await supabase.from("project_content").select("value").eq("key","sales-quote:"+id).maybeSingle();
 if(error||!data)notFound();
 const q=data.value as Quote;
 const fmt=(n:number)=>n.toLocaleString("ar-SA",{maximumFractionDigits:2});
 const origin=process.env.NEXT_PUBLIC_SITE_URL;
 const base=origin&&/^https:\/\/[a-z0-9.-]+$/i.test(origin)?origin:null;
 return <main dir="rtl" className="mx-auto max-w-3xl space-y-5 bg-white p-4 text-[#042A46] sm:p-6 print:max-w-none print:p-0"><header className="border-b-4 border-[#F7CE1C] bg-[#042A46] p-6 text-white"><img src="/awaed-logo.webp" alt="عوايد" className="mb-4 h-16 w-auto rounded bg-white p-2"/><h1 className="text-3xl font-bold">عوايد | AWAED</h1><h2 className="mt-2 text-xl font-semibold">عرض سعر عقاري</h2><p className="mt-1 text-sm">شركة عوايد العقارية</p></header><p className="break-all text-sm">رقم العرض: <span dir="ltr">{q.id}</span></p><p>الإصدار: {q.issued.slice(0,10)} · الصلاحية: {q.expires.slice(0,10)}</p><p>العميل: {q.customer??"غير مسجل"}</p><p>رقم الجوال: <span dir="ltr">{q.phone??"غير مسجل"}</span></p><p>الموظف: {q.employee}</p><p>الحالة: {Date.parse(q.expires)<Date.now()?"منتهي الصلاحية":"ساري الصلاحية"}</p>{q.items.map(p=>{const link=base?base+"/ar/properties/"+encodeURIComponent(p.id):null;const qr=qrcode(0,"M");if(link){qr.addData(link);qr.make();}return <section key={p.id} className="break-inside-avoid rounded-xl border p-4"><h3 className="font-bold">{p.project==="doha-hills"?"الدوحة هيلز":p.project} · قطعة {p.plot} · بلك {p.block}</h3><p>المساحة: {fmt(p.area)} م² · سعر المتر: {fmt(p.price/p.area)} ر.س</p><p>قيمة الأرض: {fmt(p.price)} ر.س</p>{link&&<a href={link} className="inline-block" aria-label="رابط القطعة"><span dangerouslySetInnerHTML={{__html:qr.createSvgTag(3,8)}}/><span className="block text-xs">امسح الرمز لعرض تفاصيل القطعة</span></a>}</section>})}{[["قيمة الأراضي",q.subtotal],["السعي",q.brokerage],["ضريبة السعي",q.vat],["ضريبة التصرفات",q.transfer]].map(([label,value])=><div key={label} className="flex justify-between border-b p-2"><strong>{label}</strong><span>{fmt(Number(value))} ر.س</span></div>)}<section className="break-inside-avoid rounded-lg border-2 border-[#F7CE1C] p-4"><p className="text-sm">الإجمالي التقديري شامل الرسوم المسجلة</p><p className="mt-1 text-2xl font-bold">{fmt(q.total)} ر.س</p></section><p className="text-sm">عرض تقديري لا يمثل حجزًا أو عقد بيع. يخضع للتحقق من التوفر والرسوم والصكوك عند إتمام البيع.</p><div className="flex flex-wrap gap-3 print:hidden"><PrintButton/><a href="/admin/sales" className="rounded-lg border p-3">العودة للعروض</a></div></main>;
}
