import {notFound} from "next/navigation";
import Link from "next/link";
import {reviewerLogout} from "../login/actions";
import {createClient} from "@/lib/supabase/server";
import {readinessPreview,reviewRows} from "@/lib/rega-readiness";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if((locale!=="ar"&&locale!=="en")||!readinessPreview(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL))notFound();
 const ar=locale==="ar";
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)notFound();
 const {data,error}=await supabase.from("rega_reviewer_access").select("user_id").eq("user_id",user.id).maybeSingle();
 if(error||!data)notFound();
 return <main id="main-content" className="awaed-shell space-y-6 py-12"><h1 className="text-3xl font-bold">{ar?"مساحة المراجع المعزولة":"Isolated reviewer workspace"}</h1><p>{ar?"هذه المساحة للعرض فقط. لا تعرض بيانات العملاء أو سجلات الإدارة، وليست اعتمادًا من الهيئة.":"Read-only review area. No customer or admin records; not regulatory approval."}</p><Link className="underline" href={`/${locale}/regulator-review`}>{ar?"دليل الاختبار":"Review guide"}</Link><Link className="block underline" href={`/${locale}/complaints`}>{ar?"اختبار تقديم شكوى اصطناعية":"Synthetic complaint test"}</Link><form action={reviewerLogout}><input type="hidden" name="locale" value={locale}/><button className="rounded border p-3">{ar?"تسجيل الخروج":"Sign out"}</button></form>{ar&&<div className="space-y-2">{reviewRows.map(([n,title,status])=><p key={n} className="rounded-lg border p-3">{n}. {title} — {status}</p>)}</div>}</main>;
}
