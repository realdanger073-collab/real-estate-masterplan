"use server";

import { revalidatePath } from "next/cache";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import { checkInquiryRateLimit } from "@/lib/rate-limit";
import { salesService } from "@/lib/supabase/sales-service";
import { inquiryWriterMode } from "@/lib/inquiry-write-policy";
import { inquiryFailureMessage, type InquiryFailureReason } from "@/lib/inquiry-feedback";
import { marketingLeadFields,markCampaignContact } from "@/lib/marketing-server";

export type InquiryActionState = {
  status: "idle" | "success" | "error";
  saved?: boolean;
  whatsappReady?: boolean;
  savedMessage?: string;
  errorMessage?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "phone" | "message", string>>;
};

export async function submitInquiry(
  _previousState: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  const name = String(formData.get("name") ?? "").replace(/\s+/g, " ").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) - (digit.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660)));
  const whatsapp = formData.get("channel") === "whatsapp";
  const message = String(formData.get("message") ?? "").replace(/\r\n?/g, "\n").trim() || (whatsapp ? "استفسار عبر واتساب — تواصل مع المبيعات" : "");
  const website = String(formData.get("website") ?? "").trim();
  const plotId = String(formData.get("plot_id") ?? "").trim();
  const locale = formData.get("locale") === "en" ? "en" : "ar";
  const isArabic = locale === "ar";
  const failure = (reason: InquiryFailureReason, retryAfterSeconds?: number): InquiryActionState => {
    // Reason codes only: never log customer names, phones, messages or tokens.
    console.warn("Inquiry not saved", { code: reason });
    return { status: "error", errorMessage: inquiryFailureMessage(reason, isArabic, retryAfterSeconds) };
  };
  const startedAt = Number(formData.get("form_started_at") ?? 0);
  const elapsed = Date.now() - startedAt;

  // Honeypot: silently accept automated submissions without storing them.
  if (website) return { status: "success" };

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const fieldErrors: NonNullable<InquiryActionState["fieldErrors"]> = {};
  const controlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
  if (name.length < 2 || name.length > 120 || controlCharacters.test(name)) {
    fieldErrors.name = isArabic ? "الاسم يجب أن يكون بين حرفين و120 حرفًا ولا يحتوي على محارف غير مسموحة." : "Name must be 2–120 characters and contain no unsupported control characters.";
  }
  if ((email && !emailPattern.test(email)) || email.length > 254) fieldErrors.email = isArabic ? "أدخل بريدًا إلكترونيًا صحيحًا." : "Enter a valid email address.";
  if (phone.length > 40 || !/^\+?\d{8,15}$/.test(phone.replace(/[().\-\s]/g, ""))) fieldErrors.phone = isArabic ? (phone ? "فضلاً أدخل رقم جوال صحيح." : "فضلاً أدخل رقم الجوال.") : (phone ? "Enter a valid mobile number." : "Please enter your mobile number.");
  if (message.length < 5 || message.length > 5000 || controlCharacters.test(message)) {
    fieldErrors.message = isArabic ? "نص الاستفسار يجب أن يكون بين 5 و5000 حرف ولا يحتوي على محارف غير مسموحة." : "Message must be 5–5,000 characters and contain no unsupported control characters.";
  }
  if (Object.keys(fieldErrors).length > 0) return { status: "error", fieldErrors };
  // A minimum completion time is a weak bot signal, not a rate limiter.
  if (!Number.isFinite(startedAt) || startedAt <= 0 || elapsed < 1200 || elapsed > 6 * 60 * 60 * 1000) {
    return failure("form-timing");
  }

  const rateLimit = await checkInquiryRateLimit().catch(() => null);
  if (!rateLimit) {
    return failure("temporarily-unavailable");
  }
  if (!rateLimit.configured) {
    console.warn("Inquiry rate limiting is inactive: Upstash Redis is not configured.");
  }
  if (!rateLimit.allowed) return rateLimit.configured
    ? failure("rate-limited", rateLimit.retryAfterSeconds)
    : failure("temporarily-unavailable");

  const mode = inquiryWriterMode(process.env.NEXT_PUBLIC_SITE_URL, process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NODE_ENV, process.env.AWAED_LOCAL_CAD_PREVIEW);
  if (mode === "blocked" || (mode === "private" && process.env.NODE_ENV === "production" && !rateLimit.configured)) return failure("temporarily-unavailable");

  try {
    // No anonymous write fallback on the official or isolated Preview sites.
    const supabase = mode === "private" ? salesService() : await createClient();
    let verifiedPlotId: string | null = null;
    if (plotId) {
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidPattern.test(plotId)) return failure("plot-unavailable");
      const { data: plot, error: plotError } = await createPublicClient()
        .from("plots").select("id").eq("id", plotId).eq("is_published", true).eq("is_demo", false).maybeSingle();
      if (plotError) return failure("temporarily-unavailable");
      if (!plot) return failure("plot-unavailable");
      verifiedPlotId = plot.id;
    }
    const { error } = await supabase.from("inquiries").insert({
      name,
      email: email || null,
      phone: phone || null,
      message,
      plot_id: verifiedPlotId,
      ...(mode === "private" ? await marketingLeadFields(formData) : {}),
    });

    if (error) {
      // Log only the database error code; never log inquiry PII or message content.
      console.error("Inquiry submission failed", { code: error.code ?? "unknown" });
      return failure("temporarily-unavailable");
    }
    if (whatsapp) await markCampaignContact("whatsapp").catch(()=>{});
    // The insert already committed. A cache refresh failure must not report an unsaved inquiry or invite a duplicate submission.
    try {
      revalidatePath("/admin");
      revalidatePath("/admin/clients");
    } catch {
      console.warn("Inquiry saved; dashboard refresh failed", { code: "cache-refresh" });
    }
    return { status: "success", saved: true, whatsappReady: whatsapp, ...(whatsapp ? { savedMessage: message } : {}) };
  } catch {
    // Keep unexpected failures private and avoid logging visitor-submitted data.
    console.error("Inquiry submission failed", { code: "unexpected" });
    return failure("temporarily-unavailable");
  }
}
