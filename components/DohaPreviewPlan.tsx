import { getDictionary } from "@/lib/dictionaries";
import imagery from "@/data/doha-map-imagery.json";
import type { PreviewImagery } from "@/components/Roadmap";
import municipalReference from "@/data/doha-municipal-reference.json";
import { ParcelExplorer } from "@/components/ParcelExplorer";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { DohaResidentialExplorer } from "@/components/DohaResidentialExplorer";
import { DohaResidentialAudit } from "@/components/DohaResidentialAudit";
import { getDohaPreviewEstimates } from "@/lib/doha-preview-estimates";

const previewImagery = {
  plan: { ...imagery.plan, coordinates: imagery.plan.coordinates as PreviewImagery["plan"]["coordinates"] },
  satellite: { ...imagery.satellite, coordinates: imagery.satellite.coordinates as PreviewImagery["plan"]["coordinates"] },
};

export async function DohaPreviewPlan({ locale, initialPlot }: { locale: "ar" | "en"; initialPlot?: string }) {
  const [{ parcels, unavailable }, whatsapp, plots] = await Promise.all([getPublicPlan(DOHA_PROJECT), getSalesWhatsapp(), getDohaPreviewEstimates()]);

  return <section aria-label={locale === "ar" ? "المخطط الهندسي" : "Engineering plan"} className="space-y-5">

    {plots ? <>
      <DohaResidentialExplorer initialPlot={initialPlot} locale={locale} inventory={parcels} whatsapp={whatsapp} plots={plots} origin={getSiteUrl()} inquiryLabels={getDictionary(locale).home.inquiryForm} />
      <DohaResidentialAudit locale={locale} plots={plots} />
    </> : <p role="alert">{locale === "ar" ? "تعذّر تحميل تقديرات القطع. حاول مرة أخرى لاحقًا." : "Plot estimates could not be loaded. Try again later."}</p>}
    <details className="rounded-xl border p-4"><summary className="cursor-pointer font-semibold">{locale === "ar" ? "موقع المشروع على الخريطة" : "Project location map"}</summary><ParcelExplorer parcels={parcels} locale={locale} whatsapp={whatsapp} origin={getSiteUrl()} unavailable={unavailable} projectOnly={DOHA_PROJECT} locationReference={municipalReference.controlPoints} previewImagery={previewImagery} /></details>
  </section>;
}
