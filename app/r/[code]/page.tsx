import { notFound,redirect } from "next/navigation";
import { findCampaign,recordCampaignConsent,clearCampaignConsent,isCampaignFixture } from "@/lib/marketing-server";
import { checkMarketingRateLimit } from "@/lib/rate-limit";
export const dynamic="force-dynamic";
export const metadata={title:"عوايد العقارية",robots:{index:false,follow:false},referrer:"no-referrer" as const};
async function choose(code:string,form:FormData){
 "use server";
 const campaign=await findCampaign(code);if(!campaign)notFound();
 if(form.get("consent")==="yes"){
   try{
     const limit=await checkMarketingRateLimit();
     if(limit.allowed&&(limit.configured||isCampaignFixture()))await recordCampaignConsent(campaign);
     else await clearCampaignConsent();
   }catch{ await clearCampaignConsent(); /* Never silently credit an older campaign on failed consent. */ }
 }else{await clearCampaignConsent();}
 redirect(campaign.destination);
}
export default async function CampaignEntry({params}:{params:Promise<{code:string}>}){
 const {code}=await params;
 const campaign=await findCampaign(code).catch(()=>null);if(!campaign)notFound();
 return <main dir="rtl" className="grid min-h-screen place-items-center bg-ink px-5 py-12"><article className="w-full max-w-lg space-y-5 rounded-2xl border-t-4 border-brass bg-white p-7 text-ink"><img src="/awaed-logo.webp" alt="عوايد العقارية" className="h-20 w-auto"/><h1 className="text-2xl font-bold">أهلًا بك في عوايد العقارية</h1><p>هل تسمح بقياس مصدر زيارتك لهذا الإعلان؟ بموافقتك نحفظ رمزًا عشوائيًا في متصفحك لمدة 7 أيام ونربط مصدر الإعلان بطلباتك وضغطات التواصل. لا نستخدم بصمة الجهاز أو نرسل بياناتك إلى منصات الإعلانات. يمكنك إلغاء الموافقة في أي وقت، والمتابعة بدون تتبع متاحة.</p><p lang="en" dir="ltr" className="text-sm">Optional campaign measurement: a random browser identifier for 7 days links this ad to your enquiry and contact clicks. You can decline or withdraw at any time.</p><form action={choose.bind(null,code)} className="grid gap-3"><button name="consent" value="yes" className="rounded-lg bg-ink px-4 py-3 font-bold text-white">موافقة ومتابعة / Accept & continue</button><button name="consent" value="no" className="rounded-lg border px-4 py-3 font-bold">متابعة دون تتبع / Continue without tracking</button></form></article></main>;
}
