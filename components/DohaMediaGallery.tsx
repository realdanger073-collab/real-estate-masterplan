import Image from "next/image";
import type { Locale } from "@/lib/i18n";

const sitePhotos = [
  { file: "site-overview", ar: "لقطة جوية عامة للموقع", en: "Aerial overview of the site" },
  { file: "site-roads", ar: "الطرق الداخلية من الأعلى", en: "Aerial view of the internal roads" },
  { file: "site-center", ar: "لقطة جوية للمنطقة المركزية", en: "Aerial view of the central area" },
];

const concepts = [
  { file: "concept-overview", ar: "تصوّر عام للأحياء والمرافق", en: "Concept view of neighbourhoods and amenities" },
  { file: "concept-park", ar: "تصوّر للحديقة والمرافق المحيطة", en: "Concept view of the park and surrounding amenities" },
  { file: "concept-street", ar: "تصوّر لأحد الشوارع السكنية", en: "Concept view of a residential street" },
];

export function DohaMediaGallery({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const groups = [
    { id: "site-photos", heading: ar ? "لقطات جوية للموقع" : "Aerial site photography", items: sitePhotos },
    { id: "concept-images", heading: ar ? "تصوّرات مستقبلية توضيحية" : "Illustrative future concepts", items: concepts },
  ];

  return (
    <section aria-labelledby="doha-media-title" className="mx-auto max-w-7xl space-y-8 px-5 py-12 sm:px-8 sm:py-16">
      <h2 id="doha-media-title" className="text-3xl font-bold text-[#042A46]">{ar ? "الدوحة هيلز بالصور" : "Doha Hills in pictures"}</h2>
      {groups.map(({ id, heading, items }) => (
        <section key={id} aria-labelledby={id}>
          <h3 id={id} className="mb-4 text-xl font-semibold text-[#042A46]">{heading}</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {items.map(({ file, ...caption }) => (
              <figure key={file} className="overflow-hidden rounded-xl bg-white shadow-sm">
                <div className="relative aspect-video bg-[#042A46]">
                  <Image src={`/doha-hills/${file}.webp`} alt="" fill unoptimized sizes="(min-width: 1280px) 400px, (min-width: 640px) 33vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="px-4 py-3 text-sm text-[#042A46]">{caption[locale]}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
