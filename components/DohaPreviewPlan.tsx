import { getDictionary } from "@/lib/dictionaries";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { DohaResidentialExplorer } from "@/components/DohaResidentialExplorer";
import { DohaResidentialAudit } from "@/components/DohaResidentialAudit";
import { estimatesFromInventory } from "@/lib/doha-preview-estimates";

export async function DohaPreviewPlan({ locale, initialPlot, deferGeographic = false }: { locale: "ar" | "en"; initialPlot?: string; deferGeographic?: boolean }) {
  const [{ parcels, unavailable }, whatsapp] = await Promise.all([getPublicPlan(DOHA_PROJECT), getSalesWhatsapp()]);
  const plots = unavailable ? null : estimatesFromInventory(parcels);

  return <section aria-label={locale === "ar" ? "المخطط الهندسي" : "Engineering plan"} className="space-y-5">

    {plots ? <>
      <DohaResidentialExplorer deferGeographic={deferGeographic} initialPlot={initialPlot} locale={locale} inventory={parcels} whatsapp={whatsapp} plots={plots} origin={getSiteUrl()} inquiryLabels={getDictionary(locale).home.inquiryForm} />
      <DohaResidentialAudit locale={locale} plots={plots} />
    </> : <p role="alert">{locale === "ar" ? "تعذّر تحميل تقديرات القطع. حاول مرة أخرى لاحقًا." : "Plot estimates could not be loaded. Try again later."}</p>}
  </section>;
}
