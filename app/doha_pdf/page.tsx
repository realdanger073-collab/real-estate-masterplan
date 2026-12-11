import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "مخطط الدوحة هيلز",
  description: "الدوحة هيلز – حي قباء، شمال جدة. استكشف المخطط وسجّل اهتمامك لدى عوايد العقارية.",
  alternates: { canonical: "https://awaedreal.sa/doha_pdf" },
  robots: { index: false, follow: true },
  openGraph: { images: ["/doha-pdf/poster.webp"] },
};

const links = [
  { label: "تفاصيل المشروع", href: "/doha", rect: [585, 1648, 1015, 1721] },
  { label: "موقع المخطط", href: "https://www.google.com/maps/search/?api=1&query=21.836464935573762%2C39.137339883581866", rect: [126, 1648, 555, 1721] },
  { label: "المخطط التفاعلي", href: "/doha#project-plan", rect: [585, 1745, 1015, 1818] },
  { label: "واتساب عوايد", href: "https://wa.me/966566874411", rect: [126, 1745, 555, 1818] },
  { label: "سجّل اهتمامك", href: "/doha#contact", rect: [585, 1842, 1015, 1915] },
  { label: "رمز موقع المشروع", href: "/doha", rect: [95, 2040, 215, 2160] },
  { label: "موقع عوايد العقارية", href: "/", rect: [240, 2040, 730, 2095] },
  { label: "سناب شات عوايد", href: "https://www.snapchat.com/add/awaedreal", rect: [240, 2100, 550, 2150] },
] as const;

export default function DohaPdfPage() {
  return (
    <main dir="rtl" lang="ar" className="min-h-screen bg-[#042A46] text-white">
      <h1 className="sr-only">مخطط الدوحة هيلز – حي قباء، شمال جدة</h1>
      <div className="relative mx-auto w-full max-w-[680px]">
        <Image src="/doha-pdf/poster.webp" alt="إعلان الدوحة هيلز: تملّك أرضك في شمال جدة، 71 قطعة سكنية و4 مرافق، عوايد العقارية." width={1125} height={2287} unoptimized priority className="block h-auto w-full" />
        {links.map(({label,href,rect:[x,y,x2,y2]}) => (
          <a key={label} href={href} aria-label={label}
            className="absolute rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white hover:bg-white/10"
            style={{left: `${x / 1125 * 100}%`,top: `${y / 2287 * 100}%`,width: `${(x2-x) / 1125 * 100}%`,height: `${(y2-y) / 2287 * 100}%`}} />
        ))}
      </div>
      <nav aria-label="روابط الإعلان" className="mx-auto grid max-w-[680px] grid-cols-2 gap-2 px-4 pb-5 pt-2 text-center text-sm">
        {links.slice(0,5).map(({label,href}) => <a key={label} href={href} className="flex min-h-11 items-center justify-center rounded-full border border-[#F7CE1C] px-2 py-2 last:col-span-2 last:bg-[#F7CE1C] last:text-[#042A46]">{label}</a>)}
        <a href="/doha-pdf/brochure.pdf" className="col-span-2 py-2 underline underline-offset-4">تحميل الإعلان PDF</a>
      </nav>
    </main>
  );
}
