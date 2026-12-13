import { requireAdmin } from "@/lib/supabase/admin";
import { leadAttributionLabel } from "@/lib/website-analytics";
import { marketingSourceNames } from "@/lib/marketing-report";
import { campaignPreviewEnabled } from "@/lib/marketing-server";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | null) {
  let text = value === null ? "" : String(value);
  // Prevent spreadsheet formula execution when a cell is opened in Excel or Sheets.
  if (/^[\s]*[=+\-@]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const requestedStatus = new URL(request.url).searchParams.get('status');
  const status = ['new', 'contacted', 'closed'].includes(requestedStatus ?? '') ? requestedStatus : null;
  const { supabase } = await requireAdmin();
  let query = supabase
    .from("inquiries")
    .select("id,created_at,name,email,phone,message,status,utm_source,utm_medium,utm_campaign,utm_content")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data: resultData, error: resultError } = await query.limit(1000);

  if (resultError) {
    return new Response("تعذر تصدير الاستفسارات.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const headers = ["تاريخ الإرسال", "الاسم", "البريد الإلكتروني", "الجوال", "الرسالة", "الحالة"];
  headers.push("مصدر الزيارة / الحملة / المقطع");
  const attribution = campaignPreviewEnabled() ? await marketingSourceNames(supabase,"inquiries",(resultData??[]).map(item=>item.id)).catch(()=>null) : null;
  const rows = (resultData ?? []).map((item) => [
    item.created_at,
    item.name,
    item.email,
    item.phone,
    item.message,
    item.status === "new" ? "جديد" : item.status === "contacted" ? "تم التواصل" : "مغلق",
    attribution?.get(item.id) ?? leadAttributionLabel(item) ?? null,
  ]);
  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const body = "\uFEFF" + csv;

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="awaed-inquiries.csv"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}
