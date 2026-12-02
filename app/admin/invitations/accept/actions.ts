"use server";

import { redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/server";

export async function acceptSalesInvitation(_previous: string, form: FormData) {
  const token = form.get("token");
  const password = form.get("password");
  const confirmation = form.get("confirmation");
  if (typeof token !== "string" || !/^[a-z0-9_-]{32,256}$/i.test(token)) {
    return "رابط الدعوة غير صالح.";
  }
  if (typeof password !== "string" || password.length < 12 ||
      new TextEncoder().encode(password).length > 72 || password !== confirmation) {
    return "أدخل كلمة مرور مطابقة من 12 حرفًا على الأقل وبحد أقصى 72 بايت.";
  }

  try {
    // Use a separate client so accepting an invite cannot modify the browser's current session.
    const supabase = createPublicClient();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: token, type: "invite" });
    if (error || !data.session || !data.user) return "رابط الدعوة غير صالح أو انتهت صلاحيته.";
    const member = await supabase.from("sales_members").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (member.error || !member.data) return "تعذر التحقق من عضوية المبيعات. تواصل مع الإدارة.";
    const updated = await supabase.auth.updateUser({ password });
    if (updated.error) return "تعذر حفظ كلمة المرور. تواصل مع الإدارة.";
  } catch {
    return "تعذر إكمال قبول الدعوة.";
  }

  redirect("/admin/login?updated=1");
}
