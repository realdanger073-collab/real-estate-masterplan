import { signOut } from "../actions";
import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { requireAdmin } from "@/lib/supabase/admin";
import { salesService } from "@/lib/supabase/sales-service";
import { inviteSalesUser, setSalesUserActive } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "دعوات موظفي المبيعات" };

const messages = new Map([
  ["sent", "أُرسلت الدعوة. يمكنك تفعيل العضوية من القائمة."],
  ["updated", "حُدّثت صلاحية الحساب."],
  ["invalid", "تحقق من البيانات المدخلة."],
  ["duplicate", "لهذا البريد عضوية مبيعات بالفعل."],
  ["failed", "تعذر إكمال العملية."],
  ["membership", "أُرسلت الدعوة وتعذر تسجيل العضوية. راجع مسؤول مشروع Supabase."],
]);

type Member = { user_id: string; name: string; email: string; active: boolean };

export default async function Invitations({ searchParams }: {
  searchParams: Promise<{ result?: string }>;
}) {
  const { user } = await requireAdmin();
  const { result } = await searchParams;
  let members: Member[] | null = null;
  try {
    const { data, error } = await salesService().from("sales_members")
      .select("user_id,name,email,active").order("name").limit(500);
    if (!error) members = data;
  } catch {
    // Keep the page available when the invitation service is unconfigured.
  }

  const message = messages.get(result ?? "");
  const success = result === "sent" || result === "updated";

  return (
    <AdminWorkspace section="invitations" email={user.email} signOut={signOut}>
      <div className="mx-auto max-w-4xl space-y-5">
        {message && <p role={success ? "status" : "alert"} className="rounded-lg border bg-white p-4">{message}</p>}
        {members === null ? (
          <p role="alert" className="rounded-lg bg-amber-50 p-4">خدمة حسابات المبيعات غير مهيأة بعد.</p>
        ) : (
          <>
            <form action={inviteSalesUser} className="space-y-3 rounded-xl border bg-white p-5">
              <h2 className="font-bold">دعوة موظف جديد</h2>
              <label className="block">اسم الموظف
                <input name="name" required maxLength={120} className="block w-full rounded border p-2" />
              </label>
              <label className="block">البريد الإلكتروني
                <input name="email" type="email" required maxLength={254} dir="ltr" className="block w-full rounded border p-2" />
              </label>
              <p className="text-sm">ترسل الدعوة بالبريد الإلكتروني. العضوية معطلة حتى تفعيلها من الإدارة.</p>
              <AdminSubmitButton label="إرسال الدعوة" pendingLabel="جارٍ الإرسال…" className="rounded-lg bg-ink p-3 text-white" />
            </form>
            <h2 className="font-bold">حسابات الموظفين</h2>
            {!members.length && <p>لا توجد حسابات مبيعات.</p>}
            {members.map((member) => (
              <section key={member.user_id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
                <div>
                  <strong>{member.name}</strong>
                  <p dir="ltr" className="break-all">{member.email}</p>
                  <p>{member.active ? "مفعّل" : "معطّل"}</p>
                </div>
                <form action={setSalesUserActive}>
                  <input type="hidden" name="id" value={member.user_id} />
                  <input type="hidden" name="active" value={String(!member.active)} />
                  <AdminSubmitButton label={member.active ? "تعطيل الحساب" : "تفعيل الحساب"} pendingLabel="جارٍ الحفظ…" className="rounded border p-2" />
                </form>
              </section>
            ))}
          </>
        )}
      </div>
    </AdminWorkspace>
  );
}
