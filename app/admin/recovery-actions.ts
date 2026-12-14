"use server";

import { redirect } from "next/navigation";
import { checkAdminRecoveryRateLimit } from "@/lib/rate-limit";
import { getSiteUrl } from "@/lib/site-url";
import { clearRecoveryProof, recoveryCallbackPath, requireRecoveryIdentity } from "@/lib/supabase/recovery";
import { createClient } from "@/lib/supabase/server";

export async function requestAdminPasswordReset(formData: FormData) {
  const email = formData.get("email");
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    redirect("/admin/forgot-password?error=email");
  }

  const rateLimit = await checkAdminRecoveryRateLimit().catch(() => null);
  if (!rateLimit?.allowed) redirect("/admin/forgot-password?error=try-later");

  try {
    if (!process.env.AWAED_RECOVERY_SIGNING_KEY || process.env.AWAED_RECOVERY_SIGNING_KEY.length < 32) {
      throw new Error("Password recovery signing key is unavailable");
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: new URL(recoveryCallbackPath, getSiteUrl()).toString(),
    });
    if (error) console.warn("Admin password recovery request did not complete", { code: error.code ?? "unknown" });
  } catch {
    console.warn("Admin password recovery service unavailable");
  }
  // A uniform response prevents disclosing account existence or email throttling.
  redirect("/admin/forgot-password?sent=1");
}

export async function updateAdminPassword(formData: FormData) {
  const { supabase } = await requireRecoveryIdentity();
  const password = formData.get("password");
  const confirmation = formData.get("confirm-password");
  if (typeof password !== "string" || password.length < 12 || password.length > 72 || password !== confirmation) {
    redirect("/admin/reset-password?error=password");
  }

  const result = await supabase.auth.updateUser({ password }).catch(() => null);
  if (!result || result.error) redirect("/admin/reset-password?error=update");

  await clearRecoveryProof();
  await supabase.auth.signOut().catch(() => null);
  redirect("/admin/login?updated=1");
}
