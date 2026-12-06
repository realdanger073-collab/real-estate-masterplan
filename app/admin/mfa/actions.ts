"use server";

import { redirect } from "next/navigation";
import { adminTotpFactorName, requireAdminIdentity } from "@/lib/supabase/admin";
import { hasValidRecoveryProof } from "@/lib/supabase/recovery";

async function requireMfaActor() {
  const actor = await requireAdminIdentity();
  if (await hasValidRecoveryProof(actor.supabase)) redirect("/admin/reset-password");
  return actor;
}

type EnrollmentState = { factorId?: string; qrCode?: string; secret?: string; error?: string };

export async function startAdminTotp(): Promise<EnrollmentState> {
  const { supabase, user } = await requireMfaActor();
  if (user.factors?.some((factor) => factor.status === "verified")) {
    return { error: "يوجد عامل تحقق مفعّل. حدّث الصفحة وأدخل رمز التحقق." };
  }

  const pending = user.factors?.filter((factor) =>
    factor.status === "unverified" && factor.factor_type === "totp" && factor.friendly_name === adminTotpFactorName) ?? [];
  for (const factor of pending) {
    const removed = await supabase.auth.mfa.unenroll({ factorId: factor.id }).catch(() => null);
    if (!removed || removed.error) return { error: "تعذر بدء الإعداد. حاول مرة أخرى." };
  }

  const result = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: adminTotpFactorName, issuer: "Awaed" })
    .catch(() => null);
  if (!result?.data) return { error: "تعذر بدء الإعداد. حاول مرة أخرى." };
  const { id, totp } = result.data;
  return { factorId: id, qrCode: totp.qr_code, secret: totp.secret };
}

export async function verifyAdminTotp(form: FormData) {
  const { supabase, user } = await requireMfaActor();
  const factorId = String(form.get("factorId") ?? "");
  const code = String(form.get("code") ?? "").trim().replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16));
  if (!/^[0-9]{6}$/.test(code)) redirect("/admin/mfa?error=invalid-format");

  const factors = user.factors ?? [];
  const factor = factors.find((item) => item.id === factorId && item.factor_type === "totp");
  const pendingEnrollment = factor?.friendly_name === adminTotpFactorName && !factors.some((item) => item.status === "verified");
  if (!factor || (factor.status !== "verified" && !pendingEnrollment)) {
    redirect("/admin/mfa?error=factor-unavailable");
  }
  const result = await supabase.auth.mfa.challengeAndVerify({ factorId, code }).catch(() => null);
  if (!result?.data) redirect("/admin/mfa?error=invalid-code");
  redirect("/admin");
}
