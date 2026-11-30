import { getPreviewInterest } from "@/lib/property-interest";
import type { requireAdmin } from "@/lib/supabase/admin";

export async function PropertyInterestReport({ supabase }: { supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"] }) {
  try {
    const interest = getPreviewInterest();
    if (!interest) return <p>إحصاءات الاهتمام غير مفعّلة في هذه البيئة.</p>;
    const rows = await interest.summary();
    if (!rows.length) return <p>لا توجد مشاهدات أو نقرات مسجلة خلال آخر 30 يومًا.</p>;
    const { data, error } = await supabase.from("plots").select("id,title,plot_number,block_number,project_key").in("id", rows.map((row) => row.plot_id)).eq("is_demo", false);
    if (error) throw error;
    const byId = new Map(data.map((plot) => [plot.id, plot]));
    return <section className="overflow-x-auto rounded-xl border border-stone bg-white p-4">
      <p className="mb-4">الاهتمام المسجل خلال آخر 30 يومًا. المشاهدات والنقرات لا تمثل عملاء فريدين أو مبيعات.</p>
      <table className="w-full text-start text-sm">
        <thead><tr>{["القطعة", "المشروع", "المشاهدات", "نقرات واتساب"].map((heading) => <th className="p-2 text-start" scope="col" key={heading}>{heading}</th>)}</tr></thead>
        <tbody>{rows.flatMap((row) => {
          const plot = byId.get(row.plot_id);
          return plot ? [<tr className="border-t border-stone" key={row.plot_id}><th scope="row" className="p-2 text-start">{plot.title || plot.plot_number} · {plot.block_number}</th><td>{plot.project_key}</td><td>{row.views}</td><td>{row.clicks}</td></tr>] : [];
        })}</tbody>
      </table>
    </section>;
  } catch {
    return <p role="alert">تعذر تحميل إحصاءات الاهتمام.</p>;
  }
}
