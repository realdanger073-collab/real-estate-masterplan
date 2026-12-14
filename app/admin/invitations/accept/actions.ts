"use server";

import { redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/server";

export async function acceptSalesInvitation(_previous: string, form: FormData) {
  const token = form.get("token");
  const password = form.get("password");
  const confirmation = form.get("confirmation");
  const access = form.get("invite-access");
  const refresh = form.get("invite-refresh");
  const validToken = typeof token === "string" && /^[a-z0-9_-]{32,256}$/i.test(token);
  const validSession = typeof access === "string" && access.length <= 8192 && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(access) &&
    typeof refresh === "string" && /^[A-Za-z0-9_-]{8,512}$/.test(refresh);
  if (!validToken && !validSession) {
    return "رابط الدعوة غير صالح.";
  }
  if (typeof password !== "string" || password.length < 12 ||
      new TextEncoder().encode(password).length > 72 || password !== confirmation) {
    return "أدخل كلمة مرور مطابقة من 12 حرفًا على الأقل وبحد أقصى 72 بايت.";
  }

  try {
    // Use a separate client so accepting an invite cannot modify the browser's current session.
    const supabase = createPublicClient();
    const { data, error } = validToken
      ? await supabase.auth.verifyOtp({ token_hash: token, type: "invite" })
      : await supabase.auth.setSession({ access_token: access as string, refresh_token: refresh as string });
    if (error || !data.session || !data.user) return "رابط الدعوة غير صالح أو انتهت صلاحيته.";
    // The default invite establishes a session for the recipient, not an admin session.
    if (!validToken) {
      const checked = await supabase.auth.getUser();
      if (checked.error || checked.data.user?.id !== data.user.id) return "تعذر التحقق من الدعوة.";
    }
    const profile = await supabase.from("profiles").select("role").eq("id",data.user.id).maybeSingle();
    if (profile.error || profile.data?.role === "admin") return "هذا المسار مخصص لحسابات المبيعات فقط.";
    const member = await supabase.from("sales_members").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (member.error || !member.data) return "تعذر التحقق من عضوية المبيعات. تواصل مع الإدارة.";
    const updated = await supabase.auth.updateUser({ password });
    if (updated.error) return "تعذر حفظ كلمة المرور. تواصل مع الإدارة.";
  } catch {
    return "تعذر إكمال قبول الدعوة.";
  }

  redirect("/admin/login?updated=1");
}
