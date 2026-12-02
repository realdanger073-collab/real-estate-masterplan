import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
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

export default function OpeningAnnouncement() {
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
            <a href="tel:+966566874411" dir="ltr" className="underline">0566874411</a>
            <a href="https://www.snapchat.com/add/test" className="underline">سناب شات <span dir="ltr">test</span></a>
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
