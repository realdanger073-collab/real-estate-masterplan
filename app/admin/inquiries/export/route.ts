import { requireAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | null) {
  let text = value === null ? "" : String(value);
  // Prevent spreadsheet formula execution when a cell is opened in Excel or Sheets.
  if (/^[\\s]*[=+\\-@]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("inquiries")
    .select("created_at,name,email,phone,message,status")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) {
    return new Response("تعذر تصدير الاستفسارات.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const headers = ["تاريخ الإرسال", "الاسم", "البريد الإلكتروني", "الجوال", "الرسالة", "الحالة"];
  const rows = (data ?? []).map((item) => [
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
