import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";
import { isAwaedPreview } from "@/lib/preview-site";
import { getSalesWhatsapp } from "@/lib/public-plan";
import { getSiteUrl } from "@/lib/site-url";
import { DohaMarketingCard } from "./DohaMarketingCard";
import { getDohaPreviewEstimates } from "@/lib/doha-preview-estimates";

export const metadata = { robots: { index: false, follow: false } };
export default async function DohaCards() {
  await requireAdmin();
  if (!isAwaedPreview()) notFound();
  const [plots, whatsapp] = await Promise.all([getDohaPreviewEstimates(), getSalesWhatsapp()]);
  return <main dir="rtl" className="mx-auto max-w-5xl space-y-5 p-5"><h1 className="text-2xl font-bold print:hidden">بطاقات الدوحة هيلز المبدئية</h1>
    {plots ? <DohaMarketingCard origin={getSiteUrl()} whatsapp={whatsapp} plots={plots} /> : <p role="alert">تعذّر تحميل تقديرات القطع.</p>}
  </main>;
}
