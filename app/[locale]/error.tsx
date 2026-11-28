"use client";

import { useEffect } from "react";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep production error details out of the visitor-facing interface.
    console.error("Public route error", error.digest ?? "unknown");
  }, [error]);

  return (
    <main id="main-content" className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center px-5 py-16" dir="auto">
      <h1 className="text-3xl font-bold">حدث خطأ غير متوقع</h1>
      <p className="mt-3 text-ink-soft">تعذر تحميل هذه الصفحة. حاول مرة أخرى.</p>
      <button type="button" onClick={() => reset()} className="mt-6 rounded-full bg-sea px-6 py-3 font-semibold text-white hover:bg-sea-deep">إعادة المحاولة</button>
    </main>
  );
}
