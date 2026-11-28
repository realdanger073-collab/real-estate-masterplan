"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const isArabic = pathname.startsWith("/ar");
  useEffect(() => {
    // Keep production error details out of the visitor-facing interface.
    console.error("Public route error", error.digest ?? "unknown");
  }, [error]);

  return (
    <main id="main-content" className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center px-5 py-16" dir={isArabic ? "rtl" : "ltr"}>
      <h1 className="text-3xl font-bold">{isArabic ? "حدث خطأ غير متوقع" : "Something went wrong"}</h1>
      <p className="mt-3 text-ink-soft">{isArabic ? "تعذر تحميل هذه الصفحة. حاول مرة أخرى." : "This page could not be loaded. Please try again."}</p>
      <button type="button" onClick={() => reset()} className="mt-6 rounded-full bg-sea px-6 py-3 font-semibold text-white hover:bg-sea-deep">{isArabic ? "إعادة المحاولة" : "Try again"}</button>
    </main>
  );
}
