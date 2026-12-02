import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { getSiteUrl } from "@/lib/site-url";
import { requireAdmin } from "@/lib/supabase/admin";
import { signOut } from "../actions";
import { createGuestInvitation, revokeGuestInvitation } from "./actions";
import { GuestInvitationShare } from "./GuestInvitationShare";

export const metadata = { title: "دعوات العملاء والزوار" };
export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("ar-SA", {
  timeZone: "Asia/Riyadh", calendar: "gregory", dateStyle: "medium", timeStyle: "short",
});

export default async function GuestInvitations({ searchParams }: {
  searchParams: Promise<{ created?: string; result?: string }>;
}) {
  const { user, supabase } = await requireAdmin();
  const { created, result } = await searchParams;
  const { data, error } = await supabase.from("guest_invitations")
    .select("id, token, guest_name, message, expires_at, revoked_at").order("created_at", { ascending: false }).limit(100);
  const now = Date.now();

  return (
    <AdminWorkspace section="guestInvitations" email={user.email} signOut={signOut}>
      <div className="mx-auto max-w-4xl space-y-5">
        {error ? <p role="alert">تعذر تحميل الدعوات.</p> : (
          <>
            <form action={createGuestInvitation} className="space-y-3 rounded-xl border bg-white p-5">
              <h2 className="font-bold">إنشاء دعوة خاصة</h2>
              <label className="block">اسم المدعو<input name="guest" required maxLength={120} className="block w-full rounded border p-2" /></label>
              <label className="block">نص الدعوة<textarea name="message" required maxLength={1000} rows={4} className="block w-full rounded border p-2" /></label>
              <label className="block">مدة الصلاحية بالأيام<input name="days" type="number" min={1} max={90} defaultValue={7} required className="block rounded border p-2" /></label>
              <p className="text-sm">يمكن لمن لديه الرابط فتح الدعوة حتى انتهاء صلاحيتها أو إلغائها.</p>
              <AdminSubmitButton label="إنشاء الدعوة" pendingLabel="جارٍ الإنشاء…" className="rounded-lg bg-ink px-4 py-2 text-white" />
            </form>
            {result === "invalid" && <p role="alert">تحقق من البيانات المدخلة.</p>}
            {result === "error" && <p role="alert">تعذر حفظ التغيير.</p>}
            {result === "revoked" && <p role="status">أُلغيت الدعوة.</p>}
            <h2 className="font-bold">أحدث الدعوات</h2>
            {!data?.length && <p>لا توجد دعوات حتى الآن.</p>}
            {data?.map((invitation) => {
              const expires = new Date(invitation.expires_at);
              const active = !invitation.revoked_at && expires.getTime() > now;
              return (
                <section key={invitation.id} className="space-y-2 rounded-xl border bg-white p-5">
                  {created === invitation.id && <p role="status">أُنشئت الدعوة. انسخ الرابط أو شاركه عبر واتساب.</p>}
                  <h3 className="break-words font-bold">{invitation.guest_name}</h3>
                  <p className="whitespace-pre-wrap break-words">{invitation.message}</p>
                  <p className="text-sm">{invitation.revoked_at ? "ملغاة" : active ? "سارية" : "منتهية"} · انتهاء الصلاحية {dateFormat.format(expires)}</p>
                  {active && (
                    <>
                      <GuestInvitationShare url={new URL("/invite#token=" + invitation.token, getSiteUrl()).href} />
                      <form action={revokeGuestInvitation}>
                        <input type="hidden" name="id" value={invitation.id} />
                        <AdminSubmitButton label="إلغاء الدعوة" pendingLabel="جارٍ الإلغاء…" className="rounded border px-3 py-2 text-red-800" />
                      </form>
                    </>
                  )}
                </section>
              );
            })}
          </>
        )}
      </div>
    </AdminWorkspace>
  );
}
