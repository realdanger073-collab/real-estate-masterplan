import Image from "next/image";
import { OpeningCountdown } from "@/components/OpeningCountdown";
import Link from "next/link";
import qrcode from "qrcode-generator";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/server";
import { dohaOpening, openingSite } from "@/lib/opening-settings";
import { getSiteUrl } from "@/lib/site-url";

const announcement = {
  ar: {
    title: "افتتاح مشروع الدوحة هيلز",
    brand: "عوايد العقارية",
    schedule: `${dohaOpening.dateLabel} · ${dohaOpening.hoursLabel}`,
    place: "الدوحة هيلز، شمال جدة",
    photo: "تصوّر مستقبلي توضيحي للدوحة هيلز",
    map: "موقع الافتتاح",
    qr: "رمز QR لموقع الافتتاح",
    explore: "استكشف المشروع",
    interest: "سجّل اهتمامك",
  },
  en: {
    title: "Doha Hills Opening",
    brand: "Awaed Real Estate",
    schedule: `${dohaOpening.englishDate} · ${dohaOpening.englishHours}`,
    place: "Doha Hills, North Jeddah",
    photo: "Illustrative concept of Doha Hills",
    map: "Opening venue",
    qr: "QR code for the opening venue",
    explore: "Explore Doha Hills",
    interest: "Register your interest",
  },
};

type Props = { searchParams: Promise<{ lang?: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const locale = (await searchParams).lang === "en" ? "en" : "ar";
  const copy = announcement[locale];
  const base = getSiteUrl();
  const ar = new URL("/doha/opening", base);
  const en = new URL("/doha/opening?lang=en", base);
  const title = `${copy.title} | ${copy.brand}`;
  const description = `${copy.schedule}. ${copy.place}.`;
  const images = [new URL("/doha-hills/concept-overview.webp", base)];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: locale === "en" ? en : ar, languages: { ar, en, "x-default": ar } },
    openGraph: { title, description, images, locale: locale === "en" ? "en_US" : "ar_SA" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

async function openingProfile() {
  try {
    const { data } = await createPublicClient().from("project_content").select("value").eq("key", "site_profile").maybeSingle();
    return data?.value ?? {};
  } catch {
    return {};
  }
}

export default async function OpeningAnnouncement({ searchParams }: Props) {
  const ar = (await searchParams).lang !== "en";
  const copy = announcement[ar ? "ar" : "en"];
  const project = ar ? "/doha" : "/en/projects/doha-hills";
  const profile = await openingProfile();
  const phone = typeof profile.phone === "string" && /^[0-9+().\-\s]{5,40}$/.test(profile.phone) ? profile.phone : "0566874411";
  const location = openingSite(profile.opening_location_url);
  const snapchat = dohaOpening.snapchat;
  const qr = qrcode(0, "M");
  qr.addData(location);
  qr.make();
  return (
    <main dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"} className="mx-auto max-w-5xl px-5 py-10 text-ink">
      <article className="overflow-hidden bg-ink text-white">
        <figure className="relative aspect-video">
          <picture>
            <source media="(max-width: 767px)" srcSet="/doha-hills/concept-overview-mobile.webp" />
            <source media="(max-width: 1200px)" srcSet="/doha-hills/concept-overview-medium.webp" />
            <Image src="/doha-hills/concept-overview.webp" alt="" fill loading="eager" fetchPriority="high" unoptimized className="object-cover" />
          </picture>
          <figcaption className="absolute bottom-0 start-0 bg-ink px-4 py-2 text-sm">{copy.photo}</figcaption>
        </figure>
        <div className="space-y-5 p-6 sm:p-10">
          <Image src="/awaed-logo-header.webp" alt={copy.brand} width={55} height={70} unoptimized className="rounded bg-white p-1" />
          <Link href={ar ? "/doha/opening?lang=en" : "/doha/opening"} hrefLang={ar ? "en" : "ar"} lang={ar ? "en" : "ar"} className="inline-flex min-h-11 items-center underline">
            {ar ? "English" : "العربية"}
          </Link>
          <h1 className="text-3xl font-bold sm:text-5xl">{copy.title}</h1>
          <p className="text-xl text-brass">
            {ar ? <><bdi dir="ltr">{dohaOpening.dateLabel.split(" ")[0]}</bdi>{dohaOpening.dateLabel.slice(dohaOpening.dateLabel.indexOf(" "))} · {dohaOpening.hoursLabel}</> : copy.schedule}
          </p>
          <OpeningCountdown locale={ar ? "ar" : "en"} />
          <p>{copy.place}</p>
          <div className="flex flex-wrap gap-5">
            <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`} dir="ltr" className="underline">{phone}</a>
            <a href={snapchat} className="underline">{ar ? "سناب شات" : "Snapchat"} <bdi>fahd-amer01</bdi></a>
            <a href={location} className="underline">{copy.map}</a>
            <span dir="ltr">awaedreal.sa</span>
          </div>
          <figure className="w-fit bg-white p-2"><img src={qr.createDataURL(4, 12)} alt={copy.qr} /></figure>
          <div className="flex flex-wrap gap-3">
            <Link href={project} className="bg-brass px-5 py-3 font-bold text-ink">{copy.explore}</Link>
            <Link href={`${project}#contact`} className="border border-white px-5 py-3">{copy.interest}</Link>
          </div>
        </div>
      </article>
    </main>
  );
}
