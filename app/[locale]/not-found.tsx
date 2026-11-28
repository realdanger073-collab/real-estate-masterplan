"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function LocaleNotFound() {
  const pathname = usePathname();
  const isArabic = pathname.startsWith("/ar");
  return (
    <main id="main-content" className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center px-5 py-16" dir={isArabic ? "rtl" : "ltr"}>
      <p className="text-sm font-semibold tracking-wide text-sea">404</p>
      <h1 className="mt-3 text-3xl font-bold">{isArabic ? "الصفحة غير موجودة" : "Page not found"}</h1>
      <p className="mt-3 text-ink-soft">{isArabic ? "قد يكون الرابط غير صحيح أو أن الصفحة نُقلت." : "The link may be incorrect or the page may have moved."}</p>
      <Link href={isArabic ? "/ar" : "/en"} className="mt-6 rounded-full bg-sea px-6 py-3 font-semibold text-white hover:bg-sea-deep">
        {isArabic ? "العودة للرئيسية" : "Back to home"}
      </Link>
    </main>
  );
}
