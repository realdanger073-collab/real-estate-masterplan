import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/admin";
import { salesService } from "@/lib/supabase/sales-service";
import { inviteSalesUser, setSalesUserActive } from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"إدارة موظفي المبيعات",robots:{index:false,follow:false}};
type Member={user_id:string;name:string;email:string;active:boolean};
export default async function SalesUsers(){
 await requireAdmin();
 let members:Member[]=[];let ready=false;
 try {
 const {data,error}=await salesService().from("sales_members").select("user_id,name,email,active").order("name").limit(500);
 if(!error){members=data??[];ready=true;}
 }catch{/* Fail closed until configured. */}
 return <main dir="rtl" className="mx-auto max-w-4xl space-y-5 p-6">
 <Link href="/admin/sales">العودة إلى عروض الأسعار</Link>
 <h1 className="text-3xl font-bold">إدارة حسابات موظفي المبيعات</h1>
 {!ready?<p role="alert" className="rounded-lg bg-amber-50 p-4">خدمة حسابات المبيعات غير مهيأة بعد.</p>:<>
 <form action={inviteSalesUser} className="space-y-3 rounded-xl border bg-white p-5">
 <h2 className="font-bold">دعوة موظف جديد</h2>
 <label className="block">اسم الموظف<input name="name" required maxLength={120} className="block w-full rounded border p-2"/></label>
 <label className="block">البريد الإلكتروني<input name="email" type="email" required maxLength={254} className="block w-full rounded border p-2"/></label>
 <p className="text-sm">ترسل الدعوة بالبريد الإلكتروني. العضوية معطلة حتى تفعيلها من الإدارة.</p>
 <button className="rounded-lg bg-[#042A46] p-3 text-white">إرسال الدعوة</button>
 </form>
 <h2 className="font-bold">حسابات الموظفين</h2>
 {!members.length&&<p>لا توجد حسابات مبيعات.</p>}
 {members.map(m=><section key={m.user_id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"><div><strong>{m.name}</strong><p dir="ltr">{m.email}</p><p>{m.active?"مفعّل":"معطّل"}</p></div><form action={setSalesUserActive}><input type="hidden" name="id" value={m.user_id}/><input type="hidden" name="active" value={String(!m.active)}/><button className="rounded border p-2">{m.active?"تعطيل الحساب":"تفعيل الحساب"}</button></form></section>)}
 </>}
 </main>;
}
