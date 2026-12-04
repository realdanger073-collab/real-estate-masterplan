import { ParcelExplorer } from "@/components/ParcelExplorer";
import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { getSiteUrl } from "@/lib/site-url";
import { getLocalProjectPlan } from "@/data/local-project-plans";
import { LocalProjectPlan } from "./LocalProjectPlan";
import { isAwaedPreview } from "@/lib/preview-site";

export async function PublicPlan({ locale, project }: { locale: "ar" | "en"; project?: string }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const [data, whatsapp] = configured
    ? await Promise.all([getPublicPlan(project), getSalesWhatsapp()])
    : [{ parcels: [], unavailable: false }, null] as [{ parcels: []; unavailable: false }, null];
  const localPlan = isAwaedPreview() ? getLocalProjectPlan(project) : undefined;
  if (localPlan && !data.parcels.length) return <LocalProjectPlan locale={locale} plan={localPlan} />;
  return <ParcelExplorer {...data} locale={locale} whatsapp={whatsapp} origin={getSiteUrl()}
    projectOnly={project} />;
}
