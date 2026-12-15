import {notFound} from "next/navigation";
import {reviewerLogin} from "./actions";
import {readinessPreview} from "@/lib/rega-readiness";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>,searchParams:Promise<{error?:string}>}){
 const {locale}=await params;if((locale!=="ar"&&locale!=="en")||!readinessPreview(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL))notFound();
 const ar=locale==="ar",t=(a:string,b:string)=>ar?a:b,{error}=await searchParams;
 return <main id="main-content" className="awaed-shell py-12"><h1 className="text-3xl font-bold">{t("دخول مراجع الهيئة","Reviewer sign-in")}</h1><p className="my-4">{t("للحسابات المدعوة فقط. ليس تسجيل دخول نفاذ ولا يمنح صلاحية الإدارة.","Invited accounts only. Not Nafath authentication or admin access.")}</p><form action={reviewerLogin} className="grid max-w-lg gap-4 rounded-xl border bg-white p-5"><input type="hidden" name="locale" value={locale}/><label>{t("البريد الإلكتروني","Email")}<input name="email" type="email" autoComplete="username" required maxLength={254} className="mt-1 block w-full rounded border p-3"/></label><label>{t("كلمة المرور","Password")}<input name="password" type="password" autoComplete="current-password" required maxLength={256} className="mt-1 block w-full rounded border p-3"/></label>{error&&<p role="alert">{t("تعذر الدخول أو صلاحية الدعوة غير متاحة.","Unable to sign in or invitation access unavailable.")}</p>}<button className="rounded bg-ink p-3 font-bold text-white">{t("دخول","Sign in")}</button></form></main>;
}
