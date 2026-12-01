import { isAwaedPreview } from "@/lib/preview-site";
import { getPreviewInterest } from "@/lib/property-interest";
import { dohaDraftId } from "@/lib/doha-draft-id";
import { residentialPlots } from "@/lib/doha-residential";

export async function DohaInterestMap({ days }: { days: number }) {
  if (!isAwaedPreview()) return null;
  const report = getPreviewInterest();
  if (!report) return null;
  const rows = await report.summary(days).catch(() => null);
  if (!rows) return <p role="alert">تعذر تحميل خريطة الاهتمام.</p>;
  const stats = new Map(rows.map((row) => [row.plot_id, row]));
  const max = Math.max(1, ...residentialPlots.map((plot) => stats.get(dohaDraftId(plot.number))?.views ?? 0));
  return <section className="mb-4 space-y-3 rounded-xl border border-stone bg-white p-4">
    <h2 className="font-bold">خريطة مشاهدات مخطط الدوحة هيلز</h2>
    <nav aria-label="الفترة الزمنية" className="flex flex-wrap gap-4">
      {[7, 14, 30].map((n) => <a key={n} className="underline" aria-current={n === days ? "page" : undefined} href={"/admin?section=interest&days=" + n}>{n} يومًا</a>)}
      <a className="underline" href={"/admin/interest/export?days=" + days}>تصدير CSV</a>
    </nav>
    <svg role="img" aria-label="درجات اللون حسب مشاهدات القطع" className="h-96 w-full rounded bg-slate-50" viewBox="0 0 1600 1558">
      {residentialPlots.map((plot) => {
        const views = stats.get(dohaDraftId(plot.number))?.views ?? 0;
        return <g key={plot.number}>
          <title>{`القطعة ${plot.number}: ${views} مشاهدة`}</title>
          <polygon points={plot.ring.map((point)=>point.join(",")).join(" ")} fill={views ? "#C08700" : "#E3EBF0"} fillOpacity={views ? .25 + .75 * views / max : 1} stroke="#042A46" strokeWidth="2" />
          <text textAnchor="middle" dominantBaseline="central" fontSize="20" x={plot.label[0]} y={plot.label[1]}>{plot.number}</text>
        </g>;
      })}
    </svg>
  </section>;
}
