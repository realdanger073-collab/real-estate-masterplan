export type InquiryFailureReason = "rate-limited" | "temporarily-unavailable" | "form-timing" | "plot-unavailable";

export function inquiryFailureMessage(reason: InquiryFailureReason, ar: boolean, retryAfterSeconds?: number): string {
  switch (reason) {
    case "rate-limited": {
      const seconds = typeof retryAfterSeconds === "number" && Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : 60;
      const minutes = Math.max(1, Math.ceil(Math.min(3600, Math.max(1, seconds)) / 60));
      return ar
        ? `تعذر حفظ البيانات بسبب تكرار الطلبات. فضلاً حاول مجددًا بعد ${minutes} دقيقة. بياناتك لم تُحفظ بعد.`
        : `Too many requests. Please try again in ${minutes} minute(s). Your details have not been saved yet.`;
    }
    case "form-timing":
      return ar ? "تعذر حفظ البيانات. انتظر لحظات وحاول مجددًا. إذا مضى وقت طويل على فتح النموذج، أعد فتحه." : "Could not save your details. Wait briefly and retry; if this form has been open for a long time, reopen it.";
    case "plot-unavailable":
      return ar ? "تعذر التحقق من القطعة. حدّث صفحة المشروع وحاول مجددًا." : "We could not verify this plot. Refresh the project page and try again.";
    case "temporarily-unavailable":
      return ar ? "تعذر حفظ البيانات مؤقتًا. فضلاً حاول مجددًا لاحقًا." : "We could not save your details right now. Please try again later.";
  }
}
