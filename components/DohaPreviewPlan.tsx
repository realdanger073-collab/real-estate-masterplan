import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { DohaResidentialExplorer } from "@/components/DohaResidentialExplorer";
import { DohaResidentialAudit } from "@/components/DohaResidentialAudit";

export async function DohaPreviewPlan({ locale, initialPlot }: { locale: "ar" | "en"; initialPlot?: string }) {
  const [{ parcels }, whatsapp] = await Promise.all([getPublicPlan("doha-hills"), getSalesWhatsapp()]);
  return <section aria-label={locale === "ar" ? "المخطط الهندسي" : "Engineering plan"} className="space-y-5">
    <DohaResidentialExplorer initialPlot={initialPlot} locale={locale} inventory={parcels} whatsapp={whatsapp} />
    <DohaResidentialAudit locale={locale} />
  </section>;
}
