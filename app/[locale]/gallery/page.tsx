import { LabPageHeading } from "@/components/design-lab/LabEditorial";
import { isBashayerPublic } from "@/lib/projects";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { ProjectGallery } from "@/components/ProjectGallery";
export async function generateMetadata({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;
 return {alternates:{canonical:`/${locale}/gallery`,languages:{ar:"/ar/gallery",en:"/en/gallery","x-default":"/ar/gallery"}},title:locale==="ar"?"\u0645\u0639\u0631\u0636 \u0645\u0634\u0627\u0631\u064a\u0639 \u0639\u0648\u0627\u064a\u062f":"Awaed Project Gallery",description:locale==="ar"?"\u0627\u0633\u062a\u0643\u0634\u0641 \u0635\u0648\u0631 \u0648\u062a\u0635\u0627\u0645\u064a\u0645 \u0645\u0634\u0627\u0631\u064a\u0639 \u0639\u0648\u0627\u064a\u062f \u0627\u0644\u0639\u0642\u0627\u0631\u064a\u0629":"Explore imagery and architectural concepts from Awaed Real Estate projects."};
}
export default async function GalleryPage({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;
 if(!isLocale(locale)) notFound();
 return <main id="main-content" tabIndex={-1} className="lab-interior lab-gallery-page" data-lab-page="gallery"><LabPageHeading locale={locale} title={locale==="ar"?"معرض المشاريع":"Project gallery"} lead={locale==="ar"?"استكشف صور المشاريع والتصورات المعمارية والفيديوهات.":"Explore project photography, architectural concepts and videos."}/><ProjectGallery headingLevel="h2" locale={locale} showBashayer={await isBashayerPublic()}/></main>;
}
