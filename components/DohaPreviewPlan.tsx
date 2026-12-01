import { DohaResidentialExplorer } from "@/components/DohaResidentialExplorer";
import { DohaResidentialAudit } from "@/components/DohaResidentialAudit";

export function DohaPreviewPlan({ locale, initialPlot }: { locale: "ar" | "en"; initialPlot?: string }) {
  return <section aria-label={locale === "ar" ? "المخطط الهندسي" : "Engineering plan"} className="space-y-5">
    <DohaResidentialExplorer initialPlot={initialPlot} locale={locale} />
    <DohaResidentialAudit locale={locale} />
  </section>;
}
