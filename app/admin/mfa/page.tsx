import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminAuthCard } from "@/components/AdminAuthCard";
import { hasAdminAal2, requireAdminIdentity } from "@/lib/supabase/admin";
import { hasValidRecoveryProof } from "@/lib/supabase/recovery";
import { signOut } from "../actions";
import { TotpEnrollment, TotpForm } from "./TotpForm";

export default async function AdminMfaPage() {
  const { supabase, user } = await requireAdminIdentity();
  if (await hasValidRecoveryProof(supabase)) redirect("/admin/reset-password");
  const verified = user.factors?.filter((factor) => factor.status === "verified") ?? [];
  const totp = verified.filter((factor) => factor.factor_type === "totp");
  const sessionVerified = await hasAdminAal2(supabase, user.id);

  return (
    <AdminAuthCard title="التحقق بخطوتين">
      {sessionVerified ? <div className="mt-5 space-y-3 text-center">
        <p role="status">تم التحقق من هذه الجلسة.</p>
        <Link href="/admin" className="text-sea underline">العودة إلى الإدارة</Link>
      </div> : totp.length > 0 ? <>
        <p className="mt-4 text-sm text-ink-soft">أدخل الرمز الحالي من تطبيق المصادقة.</p>
        <TotpForm factors={totp.map((factor, index) => ({ id: factor.id, label: factor.friendly_name || "تطبيق المصادقة " + (index + 1) }))} />
      </> : verified.length > 0 ? <p role="alert" className="mt-4 text-sm">تواصل مع مسؤول الحساب لاستعادة الوصول باستخدام عامل التحقق المسجّل.</p> : <TotpEnrollment />}
      <form action={signOut} className="mt-5 text-center">
        <button className="rounded-lg border border-stone px-3 py-2 text-sm">تسجيل الخروج</button>
      </form>
    </AdminAuthCard>
  );
}
