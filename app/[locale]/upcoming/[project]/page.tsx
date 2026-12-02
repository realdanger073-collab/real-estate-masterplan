import { notFound } from "next/navigation";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { isLocale } from "@/lib/i18n";
import { demandProjects } from "@/lib/lead-options";

type Props = { params: Promise<{ locale: string; project: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, project } = await params;
  if (!isLocale(locale) || (project !== "riwa-1" && project !== "riwa-2")) return {};
  return { title: demandProjects[project][locale], alternates: {
    canonical: `/${locale}/upcoming/${project}`,
    languages: { ar: `/ar/upcoming/${project}`, en: `/en/upcoming/${project}` },
  } };
}

export default async function RiwaPage({ params }: Props) {
  const { locale, project } = await params;
  if (!isLocale(locale) || (project !== "riwa-1" && project !== "riwa-2")) notFound();
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 text-ink">
      <h1 className="text-5xl font-bold">{demandProjects[project][locale]}</h1>
      <p className="mt-4 text-lg">{locale === "ar" ? "سجّل رغبتك بالشراء ليتواصل معك فريق عوايد العقارية عند توفر تفاصيل المشروع." : "Register your purchase interest. Awaed Real Estate can follow up when project details are available."}</p>
      <CustomerRequestForm locale={locale} project={project} />
    </main>
  );
}
