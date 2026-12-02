import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import qrcode from "qrcode-generator";
import { ParcelFacts } from "@/components/ParcelFacts";
import { PrintProperty } from "@/components/PrintProperty";
import { isLocale } from "@/lib/i18n";
import { getPublicProperty } from "@/lib/public-property";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default async function PropertySheet({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const parcel = await getPublicProperty(id);
  if (!parcel) notFound();
  const ar = locale === "ar";
  const path = `/${locale}/properties/${id}`;
  const url = new URL(path, getSiteUrl()).href;
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();

  return <main id="main-content" className="property-sheet mx-auto max-w-3xl p-5 sm:p-10" tabIndex={-1}>
    <article className="rounded-3xl border border-stone bg-white shadow-sm print:rounded-none print:shadow-none">
      <header className="flex items-center gap-5 border-b-4 border-brass bg-ink p-6 text-white print:bg-white print:text-ink">
        <img src="/awaed-logo.webp" alt={ar ? "شعار عوايد العقارية" : "Awaed Real Estate logo"} width="58" height="74" className="rounded bg-white p-1" />
        <div><p>{ar ? "البطاقة العقارية" : "Property fact sheet"}</p><h1 className="text-2xl font-bold">{parcel.title || `${ar ? "قطعة" : "Plot"} ${parcel.plot_number}`}</h1></div>
      </header>
      <section className="p-6"><ParcelFacts parcel={parcel} locale={locale} />{parcel.description && <p className="my-4 whitespace-pre-line break-words">{parcel.description}</p>}</section>
      <footer className="flex break-inside-avoid flex-wrap items-center gap-4 border-t border-stone p-6">
        <img alt={ar ? "رمز QR لرابط القطعة" : "QR code for the property link"} width="120" height="120" src={qr.createDataURL(4, 16)} />
        <div className="min-w-0 flex-1">
          <p>{ar ? "بيانات القطعة بتاريخ" : "Listing details as of"} <time>{new Date().toISOString().slice(0, 10)}</time></p>
          <a href={url} dir="ltr" className="block break-all text-sm underline">{url}</a>
        </div>
      </footer>
    </article>
    <div className="mt-6 flex items-center gap-5 print:hidden"><PrintProperty ar={ar} /><Link href={path} className="underline">{ar ? "عودة إلى التفاصيل" : "Back to details"}</Link></div>
    <style>{`@media print { body:has(.property-sheet) #main-content { max-width: none; padding: 0; } body:has(.property-sheet) #main-content ~ *, body:has(.property-sheet) #main-content + footer, body:has(.property-sheet) .sticky { display:none; } }`}</style>
  </main>;
}
