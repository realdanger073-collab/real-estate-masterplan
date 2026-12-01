import { getDictionary } from "@/lib/dictionaries";
import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { DohaResidentialExplorer } from "@/components/DohaResidentialExplorer";
import { DohaResidentialAudit } from "@/components/DohaResidentialAudit";
import { getDohaPreviewEstimates } from "@/lib/doha-preview-estimates";

export async function DohaPreviewPlan({ locale, initialPlot }: { locale: "ar" | "en"; initialPlot?: string }) {
  const [{ parcels }, whatsapp, plots] = await Promise.all([getPublicPlan("doha-hills"), getSalesWhatsapp(), getDohaPreviewEstimates()]);
  if (!plots) return <p role="alert">{locale === "ar" ? "تعذّر تحميل تقديرات القطع. حاول مرة أخرى لاحقًا." : "Plot estimates could not be loaded. Try again later."}</p>;
  const showLocalRoadMap = process.env.NODE_ENV === "development" && process.env.AWAED_LOCAL_CAD_PREVIEW === "1";
  const localRoadMap = showLocalRoadMap ? await Promise.all([
    import("@/components/PreviewRoadMap"),
    import("@/lib/doha-municipal-sketch"),
  ]) : null;
  const RoadMap = localRoadMap?.[0].PreviewRoadMap;
  return <section aria-label={locale === "ar" ? "المخطط الهندسي" : "Engineering plan"} className="space-y-5">
    {RoadMap && localRoadMap && <RoadMap locale={locale} parcels={localRoadMap[1].municipalSketch} referenceOnly />}
    <DohaResidentialExplorer initialPlot={initialPlot} locale={locale} inventory={parcels} whatsapp={whatsapp} plots={plots} inquiryLabels={getDictionary(locale).home.inquiryForm} />
    <DohaResidentialAudit locale={locale} plots={plots} />
  </section>;
}
