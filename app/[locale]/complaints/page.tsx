import { localeAlternates } from "@/lib/canonical-navigation";
import {notFound} from "next/navigation";
import {RegaComplaints} from "@/components/RegaComplaints";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;if(locale!=="ar"&&locale!=="en")return {};
 return {title:locale==="ar"?"مركز الشكاوى":"Complaints centre",alternates:localeAlternates(locale,"/complaints")};
}
export default async function ComplaintsPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(locale!=="ar"&&locale!=="en")notFound();const ar=locale==="ar";
 return <main id="main-content" className="awaed-shell space-y-6 py-12"><h1 className="text-3xl font-bold text-ink sm:text-5xl">{ar?"مركز الشكاوى":"Complaints centre"}</h1><section className="rounded-xl bg-[#F6F8FA] p-5 leading-8"><h2 className="font-bold">{ar?"آلية المعالجة":"Handling procedure"}</h2><p>{ar?"قيد الشكوى وإصدار رقم وتاريخ مرجعي، ثم مراجعتها ومعالجتها وتوثيق الإجراءات وإغلاقها بعد المعالجة. يمكن للمستفيد متابعة الحالة باستخدام رمز المتابعة.":"Register the complaint and issue a reference and date, review and handle it, record the action and close it after resolution. Track status using the private code."}</p><p>{ar?"تُعرض مدة المعالجة الفعلية والوقت المنقضي منذ القيد. لم تُعتمد مدة مستهدفة عامة بعد.":"Actual processing time and elapsed time since registration are shown. A general resolution target has not yet been approved."}</p></section>{process.env.NEXT_PUBLIC_SITE_URL==="https://awaed-real-estate-preview.realdanger073.workers.dev"&&<p className="rounded-lg border border-brass p-4">{ar?"بيئة معاينة: استخدم بيانات الاختبار فقط. الاسم: اختبار تجريبي، الجوال: 0000000000. لا تدخل بيانات حقيقية.":"Preview: use synthetic data only. Name: QA TEST, mobile: 0000000000. Do not enter real personal data."}</p>}<RegaComplaints locale={locale}/></main>
}
