import { SHOW_PUBLIC_MASTERPLAN } from "@/lib/public-navigation";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isAwaedPublicPlanEnabled } from "@/lib/preview-site";
import { DohaPreviewPlan } from "@/components/DohaPreviewPlan";
import { ParcelExplorer } from "@/components/ParcelExplorer";
import { getPublicPlan, getSalesWhatsapp } from "@/lib/public-plan";
import { getPublishedProjects, isBashayerPublic } from "@/lib/projects";
import { bashayerKey, isBashayer } from "@/lib/project-visibility";
import { getSiteUrl } from "@/lib/site-url";
import { portfolio, portfolioHref } from "@/lib/portfolio";
import Link from "next/link";
import type { Position } from "@/lib/parcel-plan";
import { getPreviewProjectLocation, getPreviewProjectPlan } from "@/lib/preview-project-plan";
import { LocalProjectPlan } from "@/components/LocalProjectPlan";
import { MasterplanLocations } from "@/components/MasterplanLocations";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  if (!SHOW_PUBLIC_MASTERPLAN) return { robots: { index: false, follow: false } };
  const title = locale === "ar" ? "المخطط العام لمشاريع عوايد" : "Awaed projects masterplan";
  const description = locale === "ar" ? "استكشف مواقع مشاريع عوايد ومخططاتها التفاعلية." : "Explore Awaed project locations and interactive plans.";
  return { title, description, alternates: { canonical: `/${locale}/masterplan`, languages: { ar: "/ar/masterplan", en: "/en/masterplan", "x-default": "/ar/masterplan" } }, openGraph: { title, description } };
}

export default async function MasterplanPage({ params, searchParams }: {
  params: Promise<{ locale: string }>; searchParams: Promise<{ project?: string; kind?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Preserve engineering regression coverage only in the isolated local fixture.
  const fixture = process.env.NODE_ENV === "development" && process.env.AWAED_CAMPAIGN_FIXTURE === "1" && process.env.NEXT_PUBLIC_SITE_URL === "http://127.0.0.1:13100" && process.env.NEXT_PUBLIC_SUPABASE_URL === "http://127.0.0.1:13912";
  if (!SHOW_PUBLIC_MASTERPLAN && !fixture) redirect(`/${locale}/projects`);
  const dict = getDictionary(locale);
  const ar = locale === "ar";
  const filters = { all: ar ? "جميع المشاريع" : "All projects", sale: ar ? "البيع" : "Sale", lease: ar ? "التأجير" : "Lease", upcoming: ar ? "القادمة" : "Upcoming" };
  const query = await searchParams;
  const kind = Object.keys(filters).find(key => key === query.kind) ?? "all";
  const path = `/${locale}/masterplan`;
  const filterHref = kind === "all" ? path : `${path}?kind=${kind}`;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const catalog = configured ? (await getPublishedProjects()).projects : [];
  const showBashayer = await isBashayerPublic();
  const entries: { key: string; name: string; description: string; position?: Position | null; cover: string; page: string; contact: string }[] = portfolio.flatMap(item => {
    const row = catalog.find(project => project.key === item.key);
    return (item.key === bashayerKey && !showBashayer) || row?.masterplan_visible === false || (kind !== "all" && item.kind !== kind) ? [] : [{
      key: item.key, name: row?.[`name_${locale}`] ?? item.name[locale],
      description: row?.[`description_${locale}`] || item.summary[locale],
      position: row?.map_position, cover: item.cover,
      page: portfolioHref(locale, item), contact: item.contact,
    }];
  });
  if (kind === "all") for (const row of catalog) {
    if (!row.masterplan_visible || isBashayer(row.key) || portfolio.some(item => item.key === row.key)) continue;
    entries.push({ key: row.key, name: row[`name_${locale}`], description: row[`description_${locale}`],
      position: row.map_position, cover: row.image_url, page: `/${locale}/projects/${row.key}`, contact: "project-plan" });
  }
  const selected = entries.find(item => item.key === query.project) ?? entries[0];
  const preview = isAwaedPublicPlanEnabled();
  const dohaPreview = selected?.key === "doha-hills" && preview;
  const localPlan = await getPreviewProjectPlan(selected?.key);
  const [plan, whatsapp] = selected && configured
    ? await Promise.all([getPublicPlan(selected.key), getSalesWhatsapp()])
    : [{ parcels: [], unavailable: false }, null];
  const riwaProject = selected?.key === "riwa-1" || selected?.key === "riwa-2" ? selected.key : undefined;
  const hasApprovedDohaGeometry = dohaPreview && plan.parcels.some(parcel => parcel.geometry);
  const selectionHref = (key: string) => `${filterHref}${kind === "all" ? "?" : "&"}project=${key}`;
  const markers = entries.flatMap(item => {
    const reference = (item.key === selected?.key ? localPlan?.reviewPosition : undefined) ?? getPreviewProjectLocation(item.key);
    const position = item.position ?? reference;
    const name = reference && !item.position
      ? item.name + ((item.key === "riwa-1" || item.key === "riwa-2") ? (ar ? " · موقع تقديري" : " · Estimated location") : (ar ? " · موقع مرجعي" : " · Reference location")) : item.name;
    return position ? [{ key: item.key, name, position, href: selectionHref(item.key) }] : [];
  });
  const intro = ar ? "استكشف مواقع المشاريع ومخططاتها من مكان واحد." : "Explore project locations and their plans in one place.";
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
      <section className="awaed-editorial-banner bg-[#042A46] px-5 py-9 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{dict.brand.name}</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div><h1 className="awaed-display">{ar ? "المخطط العام لمشاريع عوايد" : "Awaed projects masterplan"}</h1><p className="mt-2 max-w-2xl text-sm leading-7 text-white/90">{intro}</p></div>
          </div>
        </div>
      </section>
      <section className="awaed-shell awaed-map-workspace space-y-5 py-8">
        <nav aria-label={ar ? "تصفية المشاريع" : "Filter projects"} className="flex flex-wrap gap-2">
          {Object.entries(filters).map(([value, label]) => <Link key={value} href={value === "all" ? path : `${path}?kind=${value}`}
            aria-current={kind === value ? "true" : undefined} className="inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold aria-[current=true]:bg-ink aria-[current=true]:text-white">{label}</Link>)}
        </nav>
        <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <aside aria-label={ar ? "المشاريع" : "Projects"} className="grid gap-2 sm:grid-cols-2 lg:max-h-[40rem] lg:grid-cols-1 lg:overflow-auto">
            {entries.map(item => <Link key={item.key} prefetch={false} scroll={false} href={selectionHref(item.key)}
              aria-current={selected?.key === item.key ? "true" : undefined} className="flex items-center gap-3 rounded-xl border bg-white p-3 aria-[current=true]:border-ink">
              {item.cover && <img src={item.cover} srcSet={portfolio.some(project => project.key === item.key && project.cover === item.cover) ? "/visual/masterplan-" + item.key + "-160.webp 160w, /visual/masterplan-" + item.key + "-240.webp 240w" : undefined} sizes="80px" alt="" loading="lazy" decoding="async" className="h-14 w-20 shrink-0 rounded object-cover" />}
              <span><strong className="block">{item.name}</strong><span className="line-clamp-2 text-sm text-ink-soft">{item.description}</span></span>
            </Link>)}
          </aside>
          <div className="min-w-0 space-y-3">
            {!selected ? <div role="status" className="space-y-3 rounded-2xl border bg-white p-6 text-ink-soft"><p>{ar ? "لا توجد مشاريع متاحة ضمن هذا التصنيف حاليًا." : "No projects are currently available in this category."}</p><Link href={path} className="awaed-button awaed-button-navy">{filters.all}</Link></div> : dohaPreview && !hasApprovedDohaGeometry ? <DohaPreviewPlan locale={locale} deferGeographic /> : localPlan && (selected?.key === "dhahban" || riwaProject || !plan.parcels.length) ? <LocalProjectPlan key={selected?.key} locale={locale} plan={localPlan} interestProject={riwaProject} /> : <ParcelExplorer key={selected?.key ?? "overview"} {...plan} locale={locale} whatsapp={whatsapp} origin={getSiteUrl()} projectOnly={selected?.key} initialMapOpen={!preview} />}
            {hasApprovedDohaGeometry && <details className="rounded-xl border bg-white p-4"><summary className="cursor-pointer font-semibold">{ar ? "المخطط الهندسي" : "Engineering plan"}</summary><div className="mt-4"><DohaPreviewPlan locale={locale} deferGeographic /></div></details>}
            {selected && <MasterplanLocations key={kind} locale={locale} origin={getSiteUrl()} markers={markers} />}
          </div>
        </div>
        {selected && <div className="flex flex-wrap gap-3">
          <Link href={selected.page} className="awaed-button awaed-button-navy">{ar ? "صفحة المشروع" : "Project page"}</Link>
          <Link href={`${selected.page}#project-plan`} className="awaed-button">{ar ? "مخطط المشروع" : "Project plan"}</Link>
          <Link href={`${selected.page}#${selected.contact}`} className="awaed-button">{ar ? "تواصل بشأن المشروع" : "Contact about this project"}</Link>
          <Link href={filterHref} className="awaed-button">{ar ? "العودة إلى عرض المشاريع" : "Return to project overview"}</Link>
        </div>}

      </section>
    </main>
  );
}
