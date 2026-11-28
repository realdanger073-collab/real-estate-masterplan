"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function submitInquiry(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const website = String(formData.get("website") ?? "").trim();
  if (website) return;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name.length < 2 || name.length > 120 || !emailPattern.test(email) ||
      email.length > 254 || phone.length > 40 || message.length < 5 || message.length > 5000) {
    throw new Error("يرجى التحقق من بيانات الاستفسار.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert({
    name, email, phone: phone || null, message,
  });
  if (error) throw new Error("تعذر إرسال الاستفسار حاليًا. حاول مرة أخرى لاحقًا.");

  revalidatePath("/admin");
}
