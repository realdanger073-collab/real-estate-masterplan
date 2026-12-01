import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/admin";
export const dynamic="force-dynamic";
export const metadata={title:"إدارة موظفي المبيعات",robots:{index:false,follow:false}};
export default async function SalesUsers(){
 await requireAdmin();
 return <main dir="rtl" className="mx-auto max-w-4xl space-y-5 p-6">
 <Link href="/admin/sales">العودة إلى عروض الأسعار</Link>
 <h1 className="text-3xl font-bold">إدارة حسابات موظفي المبيعات</h1>
 <section className="rounded-xl border bg-white p-5">
 <h2 className="font-bold">صلاحيات حساب المبيعات</h2>
 <p>إنشاء عروض الأسعار ومراجعة العروض الخاصة بالموظف فقط.</p>
 <p role="status" className="mt-4 rounded-lg bg-amber-50 p-3">إنشاء الحسابات غير متاح حتى اعتماد صلاحيات قاعدة البيانات وإعداد خدمة المصادقة الإدارية.</p>
 </section></main>;
}
