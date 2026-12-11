import {notFound,redirect} from "next/navigation";
import {requireAdmin,hasAdminAal2} from "@/lib/supabase/admin";
import {AdminWorkspace} from "@/components/AdminWorkspace";
import {signOut} from "../actions";
import {saveLicense} from "./actions";
import {licenseKinds,licenseLabels,licenseState,readinessPreview,reviewRows} from "@/lib/rega-readiness";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}){
 if(!readinessPreview(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL))notFound();
 const {supabase,user}=await requireAdmin();
 if(!await hasAdminAal2(supabase,user.id))redirect("/admin/mfa");
 const {result}=await searchParams;
 const {data,error}=await supabase.from("rega_license_register").select("id,kind,scope,reference,issued_at,expires_at,evidence_note,document_checked").order("scope");
 const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 const labels={unverified:"بانتظار التحقق / تاريخ غير مثبت",expired:"منتهٍ",renewal:"تنبيه تجديد خلال 30 يومًا",recorded:"تاريخ مثبت داخليًا؛ ليس اعتمادًا حكوميًا"};
 const cls="mt-1 block w-full rounded-lg border border-stone bg-white p-3";
 const form=(r?:NonNullable<typeof data>[number])=><form action={saveLicense} className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2"><input type="hidden" name="id" value={r?.id??""}/><label>النوع<select name="kind" className={cls} defaultValue={r?.kind??"commercial_registration"}>{licenseKinds.map(k=><option key={k} value={k}>{licenseLabels[k]}</option>)}</select></label><label>المشروع أو النطاق<input name="scope" required maxLength={150} className={cls} defaultValue={r?.scope??""}/></label><label>الرقم المثبت في المستند<input name="reference" maxLength={120} className={cls} defaultValue={r?.reference??""}/></label><label>مرجع المستند (دون بيانات شخصية)<input name="evidence" maxLength={500} className={cls} defaultValue={r?.evidence_note??""}/></label><label>تاريخ الإصدار<input type="date" name="issued" className={cls} defaultValue={r?.issued_at??""}/></label><label>تاريخ الانتهاء أو التأكيد السنوي<input type="date" name="expires" className={cls} defaultValue={r?.expires_at??""}/></label><label className="flex gap-2 sm:col-span-2"><input type="checkbox" name="checked" defaultChecked={r?.document_checked??false}/> راجعت المستند داخليًا (ليس تحققًا حكوميًا)</label><button className="rounded-lg bg-ink p-3 font-bold text-white sm:col-span-2">حفظ السجل</button></form>;
 return <AdminWorkspace section="licenses" email={user.email} signOut={signOut}><p className="my-3 text-sm">سجل داخلي في المعاينة فقط. لا تُفترض تواريخ أو تراخيص. التنبيه يظهر عند فتح الصفحة ولا يرسل إشعارات خارجية.</p>{result&&<p role="status">{result==="saved"?"تم الحفظ.":"تعذر الحفظ؛ راجع المدخلات."}</p>}{error?<p role="alert">تعذر تحميل سجل التراخيص.</p>:<div className="space-y-4">{(data??[]).map(r=><article key={r.id}><h2 className="mb-2 font-bold">{r.scope} — {labels[licenseState(r.expires_at,r.document_checked,today)]}</h2>{form(r)}</article>)}<h2 className="font-bold">إضافة سجل</h2>{form()}</div>}<h2 className="mt-8 text-xl font-bold">مصفوفة الملاحظات (ملخص، لا اعتماد نهائي)</h2><div className="mt-3 space-y-2">{reviewRows.map(([n,title,status])=><p key={n} className="rounded-lg border bg-white p-3">{n}. {title} — {status}</p>)}</div></AdminWorkspace>;
}
