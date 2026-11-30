import { ParcelExplorer } from "@/components/ParcelExplorer";
import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { getSiteUrl } from "@/lib/site-url";

export async function PublicPlan({ locale, project }: { locale: "ar" | "en"; project?: string }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const [data, whatsapp] = configured
    ? await Promise.all([getPublicPlan(), getSalesWhatsapp()])
    : [{ parcels: [], unavailable: false }, null] as [{ parcels: []; unavailable: false }, null];
  const parcels = project ? data.parcels.filter(parcel => parcel.project_key === project) : data.parcels;
  return <ParcelExplorer {...data} parcels={parcels} locale={locale} whatsapp={whatsapp} origin={getSiteUrl()}
    mapKey={process.env.GOOGLE_MAPS_BROWSER_KEY} projectOnly={project} />;
}
