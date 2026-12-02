import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";

const title = "افتتاح منصة عوايد العقارية — مشروع الدوحة هيلز";
const description = "الجمعة 11 ديسمبر 2026 · الدوحة هيلز، شمال جدة. استكشف المشروع وسجّل اهتمامك.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: new URL("/doha/opening", getSiteUrl()) },
  openGraph: { title, description, images: [new URL("/doha-hills/concept-overview.webp", getSiteUrl())] },
  twitter: { card: "summary_large_image", title, description, images: [new URL("/doha-hills/concept-overview.webp", getSiteUrl())] },
};

function httpsLink(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

async function openingProfile() {
  try {
    const { data } = await createPublicClient().from("project_content").select("value").eq("key", "site_profile").maybeSingle();
    return data?.value ?? {};
  } catch {
    return {};
  }
}

export default async function OpeningAnnouncement() {
  const profile = await openingProfile();
  const phone = typeof profile.phone === "string" && /^[0-9+().\-\s]{5,40}$/.test(profile.phone) ? profile.phone : "0566874411";
  const location = httpsLink(profile.opening_location_url);
  const snapchat = httpsLink(profile.snapchat) ?? "https://www.snapchat.com/add/test";
  return (
    <main dir="rtl" className="mx-auto max-w-5xl px-5 py-10 text-ink">
      <article className="overflow-hidden bg-ink text-white">
        <figure className="relative aspect-video">
          <Image src="/doha-hills/concept-overview.webp" alt="تصوّر مستقبلي توضيحي للدوحة هيلز" fill priority unoptimized className="object-cover" />
          <figcaption className="absolute bottom-0 start-0 bg-ink px-4 py-2 text-sm">تصوّر مستقبلي توضيحي</figcaption>
        </figure>
        <div className="space-y-5 p-6 sm:p-10">
          <Image src="/awaed-logo.webp" alt="عوايد العقارية" width={55} height={70} unoptimized className="rounded bg-white p-1" />
          <h1 className="text-3xl font-bold sm:text-5xl">{title}</h1>
          <p className="text-xl text-brass"><time dateTime="2026-12-11">الجمعة، 11 ديسمبر 2026</time></p>
          <p>الدوحة هيلز · شمال جدة</p>
          <div className="flex flex-wrap gap-5">
            <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`} dir="ltr" className="underline">{phone}</a>
            <a href={snapchat} className="underline">سناب شات</a>
            {location && <a href={location} className="underline">موقع الافتتاح</a>}
            <span dir="ltr">awaedreal.sa</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/doha" className="bg-brass px-5 py-3 font-bold text-ink">استكشف المشروع</Link>
            <Link href="/doha#contact" className="border border-white px-5 py-3">سجّل اهتمامك</Link>
          </div>
        </div>
      </article>
    </main>
  );
}
