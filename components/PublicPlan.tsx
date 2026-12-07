import { ParcelExplorer } from "@/components/ParcelExplorer";
import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { getSiteUrl } from "@/lib/site-url";
import { getPreviewProjectPlan } from "@/lib/preview-project-plan";
import { LocalProjectPlan } from "./LocalProjectPlan";

export async function PublicPlan({ locale, project }: { locale: "ar" | "en"; project?: string }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const [data, whatsapp] = configured
    ? await Promise.all([getPublicPlan(project), getSalesWhatsapp()])
    : [{ parcels: [], unavailable: false }, null] as [{ parcels: []; unavailable: false }, null];
  const localPlan = await getPreviewProjectPlan(project);
  const riwaProject = project === "riwa-1" || project === "riwa-2" ? project : undefined;
  if (localPlan && (project === "dhahban" || riwaProject || !data.parcels.length)) return <LocalProjectPlan locale={locale} plan={localPlan} interestProject={riwaProject} />;
  return <ParcelExplorer {...data} locale={locale} whatsapp={whatsapp} origin={getSiteUrl()}
    projectOnly={project} />;
}
