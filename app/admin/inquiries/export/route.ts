import { requireAdmin } from "@/lib/supabase/admin";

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
  const { data, error } = await supabase
    .from("inquiries")
    .select("created_at,name,email,phone,message,status")
    .order("created_at", { ascending: false })
    .limit(1000);
  const filteredResult = status
    ? await supabase.from('inquiries').select('created_at,name,email,phone,message,status').eq('status', status).order('created_at', { ascending: false }).limit(1000)
    : null;
  const resultData = status ? filteredResult?.data : data;
  const resultError = status ? filteredResult?.error : error;

  if (resultError) {
    return new Response("تعذر تصدير الاستفسارات.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const headers = ["تاريخ الإرسال", "الاسم", "البريد الإلكتروني", "الجوال", "الرسالة", "الحالة"];
  const rows = (resultData ?? []).map((item) => [
    item.created_at,
    item.name,
    item.email,
    item.phone,
    item.message,
    item.status === "new" ? "جديد" : item.status === "contacted" ? "تم التواصل" : "مغلق",
  ]);
  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const body = "\uFEFF" + csv;

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="waleed-masterplan-inquiries.csv"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}
