"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type InquiryActionState = {
  status: "idle" | "success" | "error";
  fieldErrors?: Partial<Record<"name" | "email" | "phone" | "message", string>>;
};

export async function submitInquiry(
  _previousState: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  const name = String(formData.get("name") ?? "").replace(/\s+/g, " ").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const message = String(formData.get("message") ?? "").replace(/\r\n?/g, "\n").trim();
  const website = String(formData.get("website") ?? "").trim();
  const startedAt = Number(formData.get("form_started_at") ?? 0);
  const elapsed = Date.now() - startedAt;

  // Honeypot: silently accept automated submissions without storing them.
  if (website) return { status: "success" };

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    name.length < 2 ||
    name.length > 120 ||
    !emailPattern.test(email) ||
    email.length > 254 ||
    phone.length > 40 ||
    (phone.length > 0 && !/^[0-9+().\-\s]+$/.test(phone)) ||
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(name + message) ||
    message.length < 5 ||
    message.length > 5000
  ) {
    return { status: "error" };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("inquiries").insert({
      name,
      email,
      phone: phone || null,
      message,
    });

    if (error) {
      // Log only the database error code; never log inquiry PII or message content.
      console.error("Inquiry submission failed", { code: error.code ?? "unknown" });
      return { status: "error" };
    }
    revalidatePath("/admin");
    return { status: "success" };
  } catch {
    // Keep unexpected failures private and avoid logging visitor-submitted data.
    console.error("Inquiry submission failed", { code: "unexpected" });
    return { status: "error" };
  }
}
