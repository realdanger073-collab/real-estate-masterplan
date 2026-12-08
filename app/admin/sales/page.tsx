import {getDohaPreviewEstimates} from "@/lib/doha-preview-estimates";
import Link from "next/link";
import { requireSales } from "@/lib/supabase/sales-auth";
import { signOut } from "../actions";
import { getPublicPlan, getTransactionRates } from "@/lib/public-plan";
import { readQuoteCustomer } from "@/lib/quote-customer";
import { QuoteForm } from "./QuoteForm";
import { ADMIN_PAGE_SIZE, adminPage, adminSearch, adminPageLink, adminSearchFilter } from "@/lib/admin-pagination";
export const dynamic="force-dynamic";
export const metadata={title:"عروض أسعار عوايد العقارية",robots:{index:false,follow:false}};
export default async function Sales({searchParams}:{searchParams:Promise<{page?:string;q?:string;customer?:string}>}){
 const {supabase,isAdmin}=await requireSales();
 const params = await searchParams;
 const page = adminPage(params.page), q = adminSearch(params.q);
 const requestedCustomer = typeof params.customer === "string" ? params.customer : "";
 const customer = isAdmin && requestedCustomer ? await readQuoteCustomer(supabase, requestedCustomer) : null;
 let history = supabase.from("project_content").select("key,updated_at",{count:"exact"}).like("key","sales-quote:%");
 if (customer) history = history.eq("value->>customerRef", customer.reference);
 if (q) history = history.or(adminSearchFilter(q, "key", "value->>customer", "value->>phone"));
 const [{parcels},{data,error,count}]=await Promise.all([getPublicPlan(),history.order("updated_at",{ascending:false}).order("key").range((page-1)*ADMIN_PAGE_SIZE,page*ADMIN_PAGE_SIZE-1)]);
 const [estimates, defaults] = await Promise.all([getDohaPreviewEstimates(true), getTransactionRates()]);
 const plots=parcels.filter(p=>p.status==="available"&&p.geometry&&p.price!==null&&p.price>0&&p.area_m2>0);
 const demo=(estimates??[]).filter(p=>p.priceHalalas>0).map(p=>({id:"preview-"+p.number,project_key:"doha-hills",plot_number:p.number,block_number:p.block,price:p.priceHalalas/100}));
 const choices=[...plots,...demo];
 return <main dir="rtl" className="mx-auto max-w-4xl space-y-5 p-5">{isAdmin&&<Link href="/admin">العودة للإدارة</Link>}<form action={signOut}><button className="rounded border p-2">تسجيل الخروج</button></form><h1 className="text-3xl font-bold">بوابة عروض الأسعار</h1>{isAdmin&&<Link href="/admin/invitations" className="inline-block rounded-lg border p-3">إدارة حسابات الموظفين</Link>}<QuoteForm isAdmin={isAdmin} prices={Object.fromEntries(choices.map(({ id, price }) => [id, price!]))} defaults={defaults}><h2 className="font-bold">إنشاء عرض سعر</h2>
 {customer && <><input type="hidden" name="customerRef" value={customer.reference} /><p>مرتبط بسجل العميل · {customer.name} <Link className="underline" href="/admin/sales">عرض دون ربط</Link></p></>}
 {requestedCustomer && !customer && <p role="alert">تعذر فتح سجل العميل.</p>}<p>القطع المعتمدة متاحة للعروض الرسمية، والقطع التجريبية للعروض غير الصالحة للبيع.</p><div className="max-h-96 overflow-auto">{choices.map(p=><label key={p.id} className="flex gap-3 border-b p-3 tabular-nums"><input type="checkbox" name="plot" value={p.id}/>{p.id.startsWith("preview-")?"تجريبي — الدوحة هيلز":p.project_key==="doha-hills"?"الدوحة هيلز":p.project_key} · قطعة {p.plot_number} · بلوك {p.block_number} · {p.price?.toLocaleString("ar-SA")} ر.س</label>)}</div>{!choices.length&&<p>لا توجد قطع معتمدة متاحة للتسعير.</p>}<label className="block">اسم العميل <input name="customer" defaultValue={customer?.name} readOnly={!!customer} required maxLength={120} className="block w-full rounded border p-2"/></label><label className="block">رقم جوال العميل <input name="phone" defaultValue={customer?.phone} type="tel" autoComplete="tel" required maxLength={20} className="block w-full rounded border p-2" dir="ltr"/></label><label className="block">البريد الإلكتروني للعميل (اختياري) <input name="email" type="email" autoComplete="email" defaultValue={customer?.email} maxLength={254} className="block w-full rounded border p-2" dir="ltr"/></label><label>صلاحية العرض بالأيام <input type="number" name="days" min="1" max="90" defaultValue="7" required className="border p-2"/></label></QuoteForm><h2 className="font-bold">العروض السابقة</h2><form method="get" className="flex gap-2 flex-wrap">{customer && <input type="hidden" name="customer" value={customer.reference}/>}<input aria-label="بحث العروض" name="q" defaultValue={q} maxLength={120} placeholder="العميل أو الجوال أو رقم العرض" className="rounded border p-2"/><button className="rounded border p-2">بحث</button></form>{error&&<p>تعذر تحميل السجل</p>}{data?.map(r=><Link className="block rounded border p-3" key={r.key} href={"/admin/sales/"+r.key.slice(12)}>{r.key.slice(12)} · {r.updated_at}</Link>)}{!error&&<nav aria-label="صفحات العروض" className="flex gap-4 items-center">{page>1&&<Link href={adminPageLink("/admin/sales",page-1,{q,customer:customer?.reference})}>السابق</Link>}<span>صفحة {page} · {count??0} عرض</span>{page*ADMIN_PAGE_SIZE<(count??0)&&<Link href={adminPageLink("/admin/sales",page+1,{q,customer:customer?.reference})}>التالي</Link>}</nav>}</main>;
}
