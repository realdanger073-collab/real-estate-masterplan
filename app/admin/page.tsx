import Link from "next/link";
import { Suspense } from "react";
import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminMutationForm, AdminSubmitButton, CopyValueButton } from "@/components/AdminActionButtons";
import { MasterplanViewer } from "@/components/MasterplanViewer";
import { DohaInterestMap } from "./DohaInterestMap";
import { PropertyInterestReport } from "./PropertyInterestReport";
import { PublishedInventoryValue } from "./PublishedInventoryValue";
import { TierDrafts } from "./ProjectRegisters";
import { ProjectCatalog } from "./ProjectCatalog";
import { DohaResidentialAudit } from "@/components/DohaResidentialAudit";
import { getDohaPreviewEstimates } from "@/lib/doha-preview-estimates";
import { isAwaedPreview } from "@/lib/preview-site";
import { PreliminaryPricing } from "@/components/PreliminaryPricing";
import { CadReview } from "@/components/CadReview";
import { AdminPlanImport } from "@/components/AdminPlanImport";
import { getDictionary } from "@/lib/dictionaries";
import { canOpenSalesSection, getAdminSection, type AdminSection } from "@/lib/admin-navigation";
import { requireAdmin } from "@/lib/supabase/admin";
import { requireSales } from "@/lib/supabase/sales-auth";
import { redirect } from "next/navigation";
import { bulkUpdateInquiryStatus, signOut, updateInquiryStatus } from "./actions";
import { contentSorts, getContent, getInquiries, getMetrics, getPlots, inquirySorts, inquiryStatuses, pageSize, parameter, plotId, plotSorts, plotStatuses, tableFilters, type DashboardParams, type InquiryRow, type OfferRow, type PlotRow, type ServiceRow, type TableFilters } from "./dashboard-data";
import { button, ContentForm, Field, GeometryForm, input, MediaForm, PlotForm, secondary } from "./management-forms";
import { OperationsOverview } from "./OperationsOverview";
import { SettingsForm } from "./settings-form";
import { DigitalServices } from "./DigitalServices";
import { leadAttributionLabel } from "@/lib/website-analytics";
import { marketingSourceNames } from "@/lib/marketing-report";
import { campaignPreviewEnabled } from "@/lib/marketing-server";

export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("ar-SA", { calendar: "gregory", timeZone: "Asia/Riyadh", dateStyle: "medium", timeStyle: "short" });
const number = new Intl.NumberFormat("ar-SA");
const cell = "px-4 py-3 align-top";
const statusClass = "inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold";

function href(section: AdminSection, filters?: TableFilters, extra?: Record<string, string>) {
  const query = new URLSearchParams({ section, ...extra });
  if (filters) {
    if (filters.q) query.set("q", filters.q);
    if (filters.status !== "all") query.set("status", filters.status);
    query.set("sort", filters.sort);
    if (filters.page > 1) query.set("page", String(filters.page));
  }
  return "/admin?" + query.toString();
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-[#CBD7E1] bg-white px-4 py-8 text-center text-sm text-ink-soft">{children}</div>;
}

function QueryError({ label }: { label: string }) {
  return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">تعذر تحميل {label}. حدّث الصفحة وحاول مجددًا.</p>;
}

function Table({ label, headers, children }: { label: string; headers: string[]; children: React.ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="max-w-full overflow-x-auto rounded-2xl border border-stone bg-white">
      <table className="w-full min-w-[37rem] text-start text-sm">
        <caption className="sr-only">{label}</caption>
        <thead className="border-b border-stone bg-[#F4F7FA] text-ink"><tr>{headers.map((header) => <th key={header} scope="col" className={cell + " whitespace-nowrap text-start"}>{header}</th>)}</tr></thead>
        <tbody className="divide-y divide-stone">{children}</tbody>
      </table>
    </div>
  );
}

function Filters({ section, filters, statuses, sorts, kind }: { section: AdminSection; filters: TableFilters; statuses: Record<string, string>; sorts: Record<string, string>; kind?: string }) {
  return (
    <form action="/admin" method="get" className="grid items-end gap-3 rounded-2xl border border-stone bg-white p-4 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,1fr)_minmax(9rem,auto)_minmax(10rem,auto)_auto_auto]">
      <input type="hidden" name="section" value={section} />
      {kind && <input type="hidden" name="kind" value={kind} />}
      <Field label="البحث"><input name="q" type="search" maxLength={120} defaultValue={filters.q} className={input} /></Field>
      <Field label="تصفية حسب الحالة"><select name="status" defaultValue={filters.status} className={input}><option value="all">كل الحالات</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
      <Field label="الترتيب"><select name="sort" defaultValue={filters.sort} className={input}>{Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
      <button className={button}>تطبيق</button>
      <Link href={href(section, undefined, kind ? { kind } : undefined)} className={secondary}>مسح التصفية</Link>
    </form>
  );
}

function Pagination({ section, filters, count, kind }: { section: AdminSection; filters: TableFilters; count: number; kind?: string }) {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const extra = kind ? { kind } : undefined;
  return <nav aria-label="صفحات النتائج" className="flex flex-wrap items-center justify-between gap-2 text-sm">
    <p className="text-ink-soft">صفحة {number.format(filters.page)} من {number.format(pages)} · {number.format(count)} نتيجة</p>
    <div className="flex gap-2">
      {filters.page > 1 && <Link className={secondary} href={href(section, { ...filters, page: filters.page - 1 }, extra)}>السابق</Link>}
      {filters.page < pages && <Link className={secondary} href={href(section, { ...filters, page: filters.page + 1 }, extra)}>التالي</Link>}
    </div>
  </nav>;
}

const plotBadge = { available: "bg-emerald-50 text-emerald-800", reserved: "bg-amber-50 text-amber-900", sold: "bg-red-50 text-red-800", not_offered: "bg-stone text-ink-soft" };
const inquiryBadge = { new: "bg-amber-50 text-amber-900", contacted: "bg-sky-50 text-sky-900", closed: "bg-stone text-ink" };

async function Overview({ supabase }: { supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"] }) {
  const metrics = await getMetrics(supabase);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink p-5 text-white sm:p-7">
        <div><h2 className="text-xl font-bold">ملخص العمليات العقارية</h2><p className="mt-1 text-sm text-white/75">مؤشرات من سجلات عوايد العقارية، مع استبعاد القطع التجريبية.</p></div>
        <Link href={href("plots", undefined, { mode: "new" })} className="rounded-lg bg-brass px-4 py-2 text-sm font-bold text-ink">إضافة عقار</Link>
      </div>
      {metrics.some((metric) => metric.value === null) && <QueryError label="بعض المؤشرات" />}
      <section aria-label="الإحصائيات الفعلية" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value }, index) => (
          <article key={label} className="rounded-2xl border border-stone bg-white p-5">
            <span aria-hidden="true" className={"mb-3 block h-1 w-8 rounded-full " + (index < 4 ? "bg-brass" : "bg-sea")} />
            <h2 className="text-sm font-semibold text-ink-soft">{label}</h2>
            <p className="mt-2 text-3xl font-bold tabular-nums">{value === null ? <span className="text-base">غير متاح</span> : number.format(value)}</p>
          </article>
        ))}
      </section>
      <section aria-label="متابعة المبيعات والتسويق" className="rounded-2xl border border-stone bg-white p-5"><div className="mb-4"><p className="text-xs font-semibold text-ink-soft">مركز العمليات</p><h2 className="text-xl font-bold">متابعة العملاء والحملات</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[["الحملات والمؤثرون","/admin/campaigns","قياس الروابط والتحويلات"],["الاستفسارات","/admin?section=inquiries&status=new","متابعة الطلبات الجديدة"],["رغبات الشراء","/admin/purchase-interest","إدارة الاهتمامات العقارية"],["عروض الأسعار","/admin/sales","متابعة العروض"]].map(([title,url,description])=><Link key={url} href={url} className="group rounded-xl border border-stone p-4 transition hover:border-brass hover:bg-[#F4F7FA]"><h3 className="font-bold text-ink">{title}</h3><p className="mt-1 text-xs text-ink-soft">{description}</p><span className="mt-3 inline-block text-sm font-semibold text-ink group-hover:underline">فتح القسم ←</span></Link>)}</div></section>
      <OperationsOverview supabase={supabase} />
    </div>
  );
}

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

async function PlotSection({ supabase, section, params, isAdmin = true }: { supabase: AdminClient; section: "plots" | "masterplan" | "media"; params: DashboardParams; isAdmin?: boolean }) {
  const filters = tableFilters(params, section);
  const id = isAdmin ? plotId(params) : undefined;
  const historyQuery = id && section === "masterplan"
    ? supabase.from("plot_geometry_versions").select("version,changed_at,geometry").eq("plot_id", id).order("version", { ascending: false }).limit(20)
    : null;
  const [result, selection, history] = await Promise.all([
    getPlots(supabase, filters, section, !isAdmin),
    id ? supabase.from("plots").select("*").eq("id", id).maybeSingle() : null,
    historyQuery,
  ]);
  const rows = (result.data ?? []) as PlotRow[];
  const chosen = selection?.data as PlotRow | undefined;
  const currentFilters = { ...filters, page: result.page };
  return (
    <div className="space-y-4">
      {isAdmin && section === "plots" && <div className="flex justify-end"><Link className={button} href={href(section, currentFilters, { mode: "new" })}>إضافة عقار</Link></div>}
      {section === "masterplan" && <><AdminPlanImport /><CadReview /></>}
      {section === "masterplan" && (
        <details className="rounded-2xl border border-stone bg-white p-4">
          <summary className="cursor-pointer font-bold">معاينة المخطط التفاعلي الحالي</summary>
          <div className="mt-4"><MasterplanViewer locale="ar" dict={getDictionary("ar")} /></div>
        </details>
      )}
      {isAdmin && section === "plots" && parameter(params, "mode") === "new" && <PlotForm />}
      {selection?.error && <QueryError label="بيانات العقار المحدد" />}
      {id && !selection?.error && !chosen && <Empty>العقار المحدد غير متاح.</Empty>}
      {chosen?.is_demo && <Empty>القطعة {chosen.plot_number} سجل تجريبي محمي من التعديل والحذف.</Empty>}
      {chosen && !chosen.is_demo && (
        <div key={chosen.id}>
          {section === "plots" && <PlotForm plot={chosen} />}
          {section === "media" && <MediaForm key={chosen.updated_at} plot={chosen} />}
          {section === "masterplan" && (
            <>
              <GeometryForm key={chosen.geometry_version} plot={chosen} />
              <section className="mt-4 rounded-2xl border border-stone bg-white p-4">
                <h2 className="font-bold">سجل إصدارات الحدود</h2>
                {history?.error ? <QueryError label="سجل الإصدارات" /> : history?.data?.length ? (
                  <ul className="mt-3 space-y-2">{history.data.map((version) => (
                    <li key={version.version}><details className="rounded-lg border border-stone p-3"><summary className="cursor-pointer text-sm">الإصدار {version.version} · {date.format(new Date(version.changed_at))}</summary><pre dir="ltr" className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-all bg-stone p-3 text-xs">{JSON.stringify(version.geometry, null, 2)}</pre></details></li>
                  ))}</ul>
                ) : <p className="mt-2 text-sm text-ink-soft">لا توجد إصدارات سابقة لهذه القطعة.</p>}
              </section>
            </>
          )}
        </div>
      )}
      <Filters section={section} filters={filters} statuses={plotStatuses} sorts={plotSorts} />
      {result.error ? <QueryError label="قائمة العقارات" /> : rows.length === 0 ? <Empty>لا توجد عقارات تطابق عوامل التصفية.</Empty> : (
        <Table label={section === "media" ? "العقارات ووسائطها" : "سجل القطع"} headers={["العقار", "البلوك", "الحالة", section === "media" ? "الصور" : section === "masterplan" ? "إصدار الحدود" : "السعر والمساحة", "الإجراء"]}>
          {rows.map((plot) => (
            <tr key={plot.id} className="hover:bg-[#F7F9FB]">
              <td className={cell}><strong>{plot.title || "قطعة " + plot.plot_number}</strong><p className="text-xs text-ink-soft">{plot.is_demo ? "بيانات تجريبية" : "قطعة " + plot.plot_number + " · " + (plot.project_key ?? "doha-hills")}</p></td>
              <td className={cell}>{plot.block_number}</td>
              <td className={cell}><span className={statusClass + " " + plotBadge[plot.status]}>{plotStatuses[plot.status]}</span>{section === "plots" && <p className="mt-1 text-xs text-ink-soft">{plot.is_published ? "منشورة" : "مسودة"}</p>}</td>
              <td className={cell}>{section === "masterplan" ? number.format(plot.geometry_version) : section === "media" ? number.format((plot.gallery_images?.length ?? 0) + Number(Boolean(plot.cover_image_url))) : (
                <><p>{plot.price === null ? "عند الطلب" : number.format(plot.price) + " ر.س"}</p><p className="text-xs text-ink-soft">{number.format(plot.area_m2)} م²</p></>
              )}</td>
              <td className={cell}>{!isAdmin ? <span className="text-xs text-ink-soft">للاطلاع فقط</span> : plot.is_demo ? <span className="text-xs text-ink-soft">للقراءة فقط</span> :
                <Link className={secondary} href={href(section, currentFilters, { id: plot.id })}>{section === "media" ? "إدارة الصور" : section === "masterplan" ? "إدارة الحدود" : "تعديل العقار"}</Link>}</td>
            </tr>
          ))}
        </Table>
      )}
      {!result.error && <Pagination section={section} filters={currentFilters} count={result.count ?? 0} />}
    </div>
  );
}

function InquiryOptions() {
  return Object.entries(inquiryStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>);
}

async function Inquiries({ supabase, params, isAdmin = true }: { supabase: AdminClient; params: DashboardParams; isAdmin?: boolean }) {
  const filters = tableFilters(params, "inquiries");
  const result = await getInquiries(supabase, filters);
  const rows = (result.data ?? []) as InquiryRow[];
  const attribution = isAdmin && campaignPreviewEnabled() ? await marketingSourceNames(supabase,"inquiries",rows.map(row=>row.id)).catch(()=>null) : null;
  const exportUrl = "/admin/inquiries/export" + (filters.status !== "all" ? "?status=" + filters.status : "");
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-soft">بيانات العملاء من الاستفسارات الواردة.</p>
      {isAdmin && <a href={exportUrl} className={secondary}>تصدير CSV حسب الحالة</a>}
    </div>
    <Filters section="inquiries" filters={filters} statuses={inquiryStatuses} sorts={inquirySorts} />
    {result.error ? <QueryError label="الاستفسارات" /> : rows.length === 0 ? <Empty>لا توجد استفسارات تطابق عوامل التصفية.</Empty> : (
      <>
        {isAdmin && <AdminMutationForm action={bulkUpdateInquiryStatus} id="bulk-inquiry-status" className="flex flex-wrap items-end gap-3 rounded-xl border border-stone bg-white p-4">
          <Field label="حالة الطلبات المحددة"><select name="bulk_status" defaultValue="contacted" className={input}><InquiryOptions /></select></Field>
          <AdminSubmitButton label="تحديث المحدد" className={button} />
        </AdminMutationForm>}
        <Table label="الاستفسارات والعملاء" headers={[...(isAdmin ? ["تحديد"] : []), "العميل والتواصل", "التاريخ", "الحالة", "الرسالة والإجراء"]}>
          {rows.map((row) => <tr key={row.id}>
            {isAdmin && <td className={cell}><input type="checkbox" form="bulk-inquiry-status" name="inquiry_ids" value={row.id} aria-label={`تحديد استفسار ${row.name}`} /></td>}
            <td className={cell}><strong>{row.name}</strong><p className="mt-1 break-words text-xs text-ink-soft">المصدر: {attribution?.get(row.id) ?? leadAttributionLabel(row) ?? "غير محدد"}</p><div className="mt-2 grid gap-1">{row.email && <><a dir="ltr" className="break-all underline" href={"mailto:" + row.email + "?subject=" + encodeURIComponent("استفسار مخطط عوايد العقارية")}>{row.email}</a><CopyValueButton label="البريد" value={row.email} /></>}{row.phone && <><a dir="ltr" className="underline" href={"tel:" + row.phone}>{row.phone}</a><CopyValueButton label="رقم الجوال" value={row.phone} /></>}</div></td>
            <td className={cell}><time dateTime={row.created_at}>{date.format(new Date(row.created_at))}</time></td>
            <td className={cell}><span className={statusClass + " " + inquiryBadge[row.status]}>{inquiryStatuses[row.status]}</span></td>
            <td className={cell}>
              <details className="min-w-40"><summary className="cursor-pointer font-semibold">عرض التفاصيل</summary><p className="my-2 max-w-md whitespace-pre-wrap break-all text-ink-soft">{row.message}</p>
                {isAdmin && <AdminMutationForm action={updateInquiryStatus} className="space-y-2">
                  <input type="hidden" name="id" value={row.id} />
                  <Field label="حالة الطلب"><select name="status" defaultValue={row.status} className={input}><InquiryOptions /></select></Field>
                  <AdminSubmitButton label="تحديث الحالة" className={secondary} />
                </AdminMutationForm>}
              </details>
            </td>
          </tr>)}
        </Table>
      </>
    )}
    {!result.error && <Pagination section="inquiries" filters={{ ...filters, page: result.page }} count={result.count ?? 0} />}
  </div>;
}

async function Content({ supabase, params }: { supabase: AdminClient; params: DashboardParams }) {
  const kind = parameter(params, "kind") === "offers" ? "offers" : "services";
  const filters = tableFilters(params, "content");
  const id = plotId(params);
  const [result, selection] = await Promise.all([
    getContent(supabase, kind, filters),
    id ? supabase.from(kind).select("*").eq("id", id).maybeSingle() : null,
  ]);
  const rows = (result.data ?? []) as (OfferRow | ServiceRow)[];
  const currentFilters = { ...filters, page: result.page };
  return <div className="space-y-4">
    <nav aria-label="أنواع المحتوى" className="flex flex-wrap gap-2">
      <Link className={kind === "services" ? button : secondary} href={href("content")} aria-current={kind === "services" ? "page" : undefined}>الخدمات</Link>
      <Link className={kind === "offers" ? button : secondary} href={href("content", undefined, { kind: "offers" })} aria-current={kind === "offers" ? "page" : undefined}>العروض</Link>
      <Link className={secondary + " ms-auto"} href={href("content", currentFilters, { kind, mode: "new" })}>{kind === "offers" ? "إضافة العرض" : "إضافة الخدمة"}</Link>
    </nav>
    {selection?.error && <QueryError label="المحتوى المحدد" />}
    {id && !selection?.error && !selection?.data && <Empty>المحتوى المحدد غير متاح.</Empty>}
    {selection?.data && <ContentForm key={id} kind={kind} item={selection.data as OfferRow | ServiceRow} />}
    {parameter(params, "mode") === "new" && <ContentForm key={kind} kind={kind} />}
    <Filters section="content" filters={filters} statuses={{ published: "منشور", draft: "مسودة" }} sorts={contentSorts} kind={kind} />
    {result.error ? <QueryError label="المحتوى" /> : rows.length === 0 ? <Empty>لا يوجد محتوى يطابق عوامل التصفية.</Empty> : (
      <Table label={kind === "offers" ? "العروض العقارية" : "الخدمات"} headers={["الاسم", "حالة النشر", kind === "offers" ? "مدة العرض" : "الترتيب", "الإجراء"]}>
        {rows.map((row) => <tr key={row.id}>
          <td className={cell}><strong>{row.title}</strong></td>
          <td className={cell}><span className={statusClass + (row.is_published ? " bg-emerald-50 text-emerald-800" : " bg-stone text-ink")}>{row.is_published ? "منشور" : "مسودة"}</span></td>
          <td className={cell}>{"sort_order" in row ? number.format(row.sort_order) : [row.starts_at, row.ends_at].filter(Boolean).join(" — ") || "غير محددة"}</td>
          <td className={cell}><Link className={secondary} href={href("content", currentFilters, { kind, id: row.id })}>{kind === "offers" ? "تعديل العرض" : "تعديل الخدمة"}</Link></td>
        </tr>)}
      </Table>
    )}
    {!result.error && <Pagination section="content" filters={currentFilters} count={result.count ?? 0} kind={kind} />}
  </div>;
}

async function Settings({ supabase }: { supabase: AdminClient }) {
  const { data, error } = await supabase.from("project_content").select("value").eq("key", "site_profile").maybeSingle();
  return error ? <QueryError label="بيانات الشركة" /> : <SettingsForm profile={(data?.value ?? {}) as Record<string, string>} />;
}

async function Audit({ supabase }: { supabase: AdminClient }) {
  const { data, error } = await supabase.from("admin_audit_logs").select("id,table_name,record_id,changed_fields,created_at").order("created_at", { ascending: false }).limit(30);
  if (error) return <QueryError label="سجل التغييرات" />;
  if (!data?.length) return <Empty>لا توجد تغييرات مسجلة حتى الآن.</Empty>;
  return <Table label="آخر 30 تغييرًا مسجلًا" headers={["العملية", "التاريخ", "تفاصيل السجل"]}>{data.map((log) => (
    <tr key={log.id}>
      <td className={cell}>{log.table_name === "plots" ? "تغيير بيانات قطعة" : "تحديث حالة استفسار"}</td>
      <td className={cell}><time dateTime={log.created_at}>{date.format(new Date(log.created_at))}</time></td>
      <td className={cell}><details><summary className="cursor-pointer font-semibold">عرض التغيير</summary><p dir="ltr" className="mt-2 text-xs text-ink-soft">{log.record_id}</p><pre dir="ltr" className="mt-2 max-w-md whitespace-pre-wrap break-all rounded-lg bg-stone p-3 text-xs">{JSON.stringify(log.changed_fields, null, 2)}</pre></details></td>
    </tr>
  ))}</Table>;
}

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<DashboardParams> }) {
  const [params, { supabase, user, isAdmin }] = await Promise.all([searchParams, requireSales()]);
  const legacySection = parameter(params, "plot_q") || parameter(params, "plot_status") || parameter(params, "plot_page") ? "plots"
    : parameter(params, "inquiry_q") || parameter(params, "inquiry_status") || parameter(params, "inquiry_page") ? "inquiries" : "";
  const section = getAdminSection(parameter(params, "section") || legacySection);
  if (!isAdmin && !canOpenSalesSection(section)) redirect("/admin?section=inquiries");
  if (section === "quotes") redirect("/admin/sales");
  if (section === "purchaseInterest") redirect("/admin/purchase-interest");
  if (section === "partnerships") redirect("/admin/partnerships");
  return (
    <AdminWorkspace section={section} email={user.email} signOut={signOut} isAdmin={isAdmin}>
      <Suspense key={JSON.stringify(params)} fallback={<p role="status" className="animate-pulse rounded-xl bg-white p-5 font-semibold">جارٍ تحميل بيانات القسم…</p>}>
      {section === "overview" && <Overview supabase={supabase} />}
      {section === "pricing" && <div className="space-y-4">{isAwaedPreview() ? <DohaResidentialAudit locale="ar" admin plots={await getDohaPreviewEstimates()} /> : <PreliminaryPricing />}<TierDrafts supabase={supabase} /><PublishedInventoryValue supabase={supabase} /></div>}
      {section === "projects" && <ProjectCatalog supabase={supabase} />}
      {section === "interest" && <><DohaInterestMap days={[7,14,30].includes(Number(parameter(params,"days"))) ? Number(parameter(params,"days")) : 30} /><PropertyInterestReport supabase={supabase} /></>}
      {(section === "plots" || section === "masterplan" || section === "media") && <PlotSection supabase={supabase} section={section} params={params} isAdmin={isAdmin} />}
      {section === "inquiries" && <Inquiries supabase={supabase} params={params} isAdmin={isAdmin} />}
      {section === "content" && <Content supabase={supabase} params={params} />}
      {section === "settings" && <div className="space-y-6"><DigitalServices /><Settings supabase={supabase} /></div>}
      {section === "audit" && <Audit supabase={supabase} />}
      </Suspense>
    </AdminWorkspace>
  );
}
