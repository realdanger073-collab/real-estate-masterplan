import { requireAdmin } from "@/lib/supabase/admin";
import { isAwaedPreview } from "@/lib/preview-site";
import { getPreviewInterest } from "@/lib/property-interest";
import { dohaReferenceNumber } from "@/lib/doha-draft-id";

export async function GET(request: Request) {
  await requireAdmin();
  if (!isAwaedPreview()) return new Response(null, { status: 404 });
  const requested = Number(new URL(request.url).searchParams.get("days"));
  const days = [7,14,30].includes(requested) ? requested : 30;
  const report = getPreviewInterest();
  if (!report) return new Response(null, { status: 503 });
  const rows = (await report.summary(days)).flatMap((row) => {
    const number = dohaReferenceNumber(row.plot_id);
    return number ? [`${number},${row.views},${row.clicks}`] : [];
  });
  return new Response(["plot,views,whatsapp_clicks",...rows].join("\r\n"), { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "private, no-store",
    "Content-Disposition": 'attachment; filename="doha-interest.csv"',
  } });
}
