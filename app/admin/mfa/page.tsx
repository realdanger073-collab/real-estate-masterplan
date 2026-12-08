import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminAuthCard } from "@/components/AdminAuthCard";
import { adminTotpFactorName, hasAdminAal2, requireAdminIdentity } from "@/lib/supabase/admin";
import { hasValidRecoveryProof } from "@/lib/supabase/recovery";
import { signOut } from "../actions";
import { TotpEnrollment, TotpForm } from "./TotpForm";

const verificationErrors = {
  "invalid-format": "أدخل الرمز المكوّن من ستة أرقام.",
  "factor-unavailable": "تعذر العثور على عامل التحقق. راجع الإعداد وأعد المحاولة.",
  "invalid-code": "تعذر التحقق من الرمز. تحقّق من الرمز الحالي وحاول مرة أخرى.",
};

export default async function AdminMfaPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { supabase, user } = await requireAdminIdentity();
  if (await hasValidRecoveryProof(supabase)) redirect("/admin/reset-password");
  const verified = user.factors?.filter((factor) => factor.status === "verified") ?? [];
  const totp = verified.filter((factor) => factor.factor_type === "totp");
  const pending = user.factors?.find((factor) =>
    factor.factor_type === "totp" && factor.status === "unverified" && factor.friendly_name === adminTotpFactorName);
  const sessionVerified = await hasAdminAal2(supabase, user.id);
  const { error } = await searchParams;
  const message = typeof error === "string" && Object.hasOwn(verificationErrors, error)
    ? verificationErrors[error as keyof typeof verificationErrors] : undefined;

  return (
    <AdminAuthCard title="التحقق بخطوتين">
      {sessionVerified ? <div className="mt-5 space-y-3 text-center">
        <p role="status">تم التحقق من هذه الجلسة.</p>
        <Link href="/admin" className="text-sea underline">العودة إلى الإدارة</Link>
      </div> : totp.length > 0 ? <>
        <p className="mt-4 text-sm text-ink-soft">أدخل الرمز الحالي من تطبيق المصادقة.</p>
        <TotpForm factors={totp.map((factor, index) => ({ id: factor.id, label: factor.friendly_name || "تطبيق المصادقة " + (index + 1) }))} error={message} />
      </> : verified.length > 0 ? <p role="alert" className="mt-4 text-sm">تواصل مع مسؤول الحساب لاستعادة الوصول باستخدام عامل التحقق المسجّل.</p> :
        <TotpEnrollment pendingFactorId={pending?.id} error={message} />}
      <form action={signOut} className="mt-5 text-center">
        <button className="rounded-lg border border-stone px-3 py-2 text-sm">تسجيل الخروج</button>
      </form>
    </AdminAuthCard>
  );
}
