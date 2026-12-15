import { localeAlternates } from "@/lib/canonical-navigation";
import Link from "next/link";
import {notFound} from "next/navigation";
import {legalPages,type LegalSlug} from "@/lib/rega-legal";
export async function generateMetadata({params}:{params:Promise<{locale:string;policy:string}>}) {
 const {locale,policy}=await params;
 if((locale!=="ar"&&locale!=="en")||!Object.hasOwn(legalPages,policy))return {};
 return {title:legalPages[policy as LegalSlug][locale].title,alternates:localeAlternates(locale,"/legal/"+policy)};
}
export default async function Page({params}:{params:Promise<{locale:string;policy:string}>}){
const {locale,policy}=await params;
if((locale!=="ar"&&locale!=="en")||!Object.hasOwn(legalPages,policy))notFound();
const copy=legalPages[policy as LegalSlug][locale];
return <main id="main-content" className="awaed-shell py-12 sm:py-20"><article className="mx-auto max-w-4xl space-y-6"><h1 className="text-3xl font-bold text-ink sm:text-5xl">{copy.title}</h1><p className="rounded-lg border border-brass p-3 text-sm">{locale==="ar"?"مسودة للمعاينة والمراجعة قبل الاعتماد.":"Preview draft pending approval."}</p>{copy.sections.map(([heading,body])=><section key={heading} className="rounded-xl border border-stone bg-white p-5 sm:p-7"><h2 className="text-xl font-bold text-ink">{heading}</h2><p className="mt-3 leading-8">{body}</p></section>)}<Link href={`/${locale}/complaints`} className="inline-flex rounded-lg bg-brass px-5 py-3 font-bold text-ink">{locale==="ar"?"مركز الشكاوى":"Complaints centre"}</Link></article></main>
}