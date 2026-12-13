import Link from "next/link";
import { getPreviewLandingMetrics } from "@/lib/landing-metrics";
import type { requireAdmin } from "@/lib/supabase/admin";

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

export function riyadhDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export async function OperationsOverview({ supabase }: { supabase: AdminClient }) {
  const landingCountsPromise=getPreviewLandingMetrics();
  const today = riyadhDate();
  const dayStart=new Date(today+"T00:00:00+03:00").toISOString();
  const [dailyInterest,dailyInquiry,dailyPartnership]=await Promise.all([
    supabase.from("customer_requests").select("id",{count:"exact",head:true}).eq("category","interest").gte("created_at",dayStart),
    supabase.from("inquiries").select("id",{count:"exact",head:true}).gte("created_at",dayStart),
    supabase.from("customer_requests").select("id",{count:"exact",head:true}).eq("category","partnership").gte("created_at",dayStart),
  ]);
  const [interest, partnership, inquiries, clients, vip, followups, resale, latest] = await Promise.all([
    supabase.from("customer_requests").select("id", { count: "exact", head: true }).eq("category", "interest").is("read_at", null),
    supabase.from("customer_requests").select("id", { count: "exact", head: true }).eq("category", "partnership").is("read_at", null),
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("project_content").select("key", { count: "exact", head: true }).like("key", "crm:%"),
    supabase.from("project_content").select("key", { count: "exact", head: true }).like("key", "crm:%").eq("value->>vip", "true"),
    supabase.from("project_content").select("key", { count: "exact", head: true }).like("key", "crm:%").gt("value->>followup", "").lte("value->>followup", today),
    supabase.from("project_content").select("key", { count: "exact", head: true }).like("key", "resale:%"),
    supabase.from("customer_requests").select("id,category").is("read_at", null).order("created_at", { ascending: false }).limit(6),
  ]);

  const landingCounts=await landingCountsPromise;
  const dohaHits=landingCounts?.filter(row=>row.route==="doha"&&row.outcome==="ok").reduce((total,row)=>total+row.hits,0);
  return (
    <section aria-label="متابعة العملاء والطلبات" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">متابعة العملاء والطلبات</h2><span className="text-xs text-ink-soft">توقيت السعودية</span></div>
      <div className="grid gap-3 sm:grid-cols-3">{([["رغبات الشراء اليوم",dailyInterest,"/admin/purchase-interest"],["استفسارات اليوم",dailyInquiry,"/admin?section=inquiries"],["شراكات اليوم",dailyPartnership,"/admin/partnerships"]] as const).map(([label,r,href])=><Link key={href} href={href} className="rounded-xl border border-stone border-t-4 border-t-brass bg-white p-4 hover:border-ink"><span className="text-sm text-ink-soft">{label}</span><strong className="mt-2 block text-3xl font-bold tabular-nums">{r.error||r.count===null?"—":r.count.toLocaleString("ar-SA")}</strong></Link>)}</div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {([
          ["رغبات شراء غير مقروءة", interest.count, "/admin/purchase-interest?unread=1"],
          ["طلبات شراكة غير مقروءة", partnership.count, "/admin/partnerships?unread=1"],
          ["استفسارات جديدة", inquiries.count, "/admin?section=inquiries&status=new"],
          ["العملاء المسجلون", clients.count, "/admin/clients"],
          ["العملاء المميزون", vip.count, "/admin/clients?filter=vip"],
          ["المتابعات المستحقة", followups.count, "/admin/clients?filter=due"],
          ["طلبات إعادة البيع", resale.count, "/admin/resale"],
        ] as const).map(([label, count, href]) => (
          <Link key={href} href={href} className="rounded-xl border bg-white p-4">
            <span className="block font-semibold">{label}</span>
            <strong className="text-lg">{count === null ? "غير متاح" : count.toLocaleString("ar-SA")}</strong>
          </Link>
        ))}
      </div>
      {landingCounts!==null&&<div className="rounded-xl border border-stone bg-white p-4"><h3 className="font-bold">وصول صفحة الدوحة — المعاينة</h3><strong className="block text-2xl tabular-nums">{dohaHits?.toLocaleString("ar-SA")}</strong><p className="text-xs text-ink-soft">طلبات مستند ناجحة خلال 7 أيام بتوقيت الرياض؛ ليست جلسات أو زوارًا فريدين. لا نحفظ معرّفات الزوار أو روابطهم الكاملة.</p></div>}
      {!!latest.data?.length && <ul className="space-y-2 rounded-xl border bg-white p-4">
        {latest.data.map(({ id, category }, index) => <li key={id}>
          <Link className="underline" href={`/admin/${category === "interest" ? "purchase-interest" : "partnerships"}?id=${id}`}>
            {category === "interest" ? "فتح رغبة شراء جديدة" : "فتح طلب شراكة جديد"} ({index + 1})
          </Link>
        </li>)}
      </ul>}
    </section>
  );
}
