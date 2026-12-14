import { requireAdmin } from "@/lib/supabase/admin";
import { demandProjects, type DemandProject } from "@/lib/lead-options";
import { clientStages, type Customer } from "@/lib/customer-records";
import {marketingSourceNames} from "@/lib/marketing-report";
import {campaignPreviewEnabled} from "@/lib/marketing-server";

export const dynamic = "force-dynamic";
const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };

function cell(value: unknown) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export async function GET() {
  const { supabase } = await requireAdmin();
  const showMarketing=campaignPreviewEnabled();
  const rows: unknown[][] = [["المصدر", "الاسم", "الجوال", "البريد الإلكتروني", "المشروع", "العقار", "الحالة",...(showMarketing?["المؤثر / الحملة"]:[]),"الملاحظات","نوع التسجيل"]];
  // Export each source once. Never store a second copy of customer data.
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const [requests, inquiries, manual] = await Promise.all([
      supabase.from("customer_requests").select("id,name,phone,email,project,plot_id,category,status,notes,submission_kind").order("id").range(offset, offset + pageSize - 1),
      supabase.from("inquiries").select("id,name,phone,email,plot_id,status,message").order("id").range(offset, offset + pageSize - 1),
      supabase.from("project_content").select("key,value").like("key","crm:%").order("key").range(offset, offset + pageSize - 1),
    ]);
    if (requests.error || inquiries.error || manual.error) return new Response("تعذر تحميل ملف بيانات العملاء.", { status: 500, headers: privateHeaders });
    const attribution=showMarketing?await Promise.all([marketingSourceNames(supabase,"customer_requests",(requests.data??[]).map(x=>x.id)),marketingSourceNames(supabase,"inquiries",(inquiries.data??[]).map(x=>x.id))]).catch(()=>null):[new Map<string,string>(),new Map<string,string>()];
    if(!attribution)return new Response("تعذر تحميل إسناد الحملات",{status:503,headers:privateHeaders});
    for (const item of requests.data ?? []) rows.push([item.category === "partnership" ? "طلب شراكة" : "رغبة شراء", item.name, item.phone, item.email, demandProjects[item.project as DemandProject]?.ar ?? item.project, item.plot_id, item.status,...(showMarketing?[attribution[0].get(item.id)??""]:[]),item.notes,item.submission_kind==="internal"?"داخلي":item.submission_kind==="test"?"اختبار":"الموقع"]);
    for (const item of inquiries.data ?? []) rows.push(["استفسار", item.name, item.phone, item.email, "", item.plot_id, item.status,...(showMarketing?[attribution[1].get(item.id)??""]:[]),item.message,"استفسار"]);
    for (const item of manual.data ?? []) {
      const c = item.value as Customer;
      rows.push(["إضافة إدارية", c.name, c.phone, c.email, demandProjects[c.project as DemandProject]?.ar ?? c.project, c.plots, clientStages[c.stage] ?? c.stage,...(showMarketing?[""]:[]),c.notes,"يدوي"]);
    }
    if ([requests.data, inquiries.data, manual.data].every(items => (items?.length ?? 0) < pageSize)) break;
    // Explicitly fail rather than silently producing an incomplete file.
    if (offset >= 49500) return new Response("عدد السجلات يتجاوز حد التصدير. تواصل مع المسؤول.", { status: 413, headers: privateHeaders });
  }
  return new Response("\uFEFF" + rows.map(row => row.map(cell).join(",")).join("\r\n"), {
    headers: { ...privateHeaders, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="awaed-customers.csv"' },
  });
}
