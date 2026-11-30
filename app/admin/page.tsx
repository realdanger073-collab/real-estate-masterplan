import Image from "next/image";
import { requireAdmin } from "@/lib/supabase/admin";
import { AdminSubmitButton, ConfirmSubmitButton, CopyValueButton } from "@/components/AdminActionButtons";
import { ConfirmPublishCheckbox } from "@/components/ConfirmPublishCheckbox";
import { bulkUpdateInquiryStatus, createOffer, createPlot, createService, deleteOffer, deletePlot, deleteService, removePropertyImage, signOut, updateInquiryStatus, updateOffer, updatePlot, updateService, updateSiteProfile } from "./actions";

export const dynamic = "force-dynamic";

type PlotRow = {
  id: string;
  plot_number: string;
  block_number: string;
  area_m2: number;
  price: number | null;
  status: "available" | "reserved" | "sold";
  is_demo: boolean;
  is_published: boolean;
  title: string | null;
  description: string | null;
  location_label: string | null;
  google_maps_url: string | null;
  cover_image_url: string | null;
  gallery_images: string[];
};
type ServiceRow = { id: string; title: string; description: string; sort_order: number; is_published: boolean };
type OfferRow = { id: string; title: string; description: string; image_url: string | null; starts_at: string | null; ends_at: string | null; is_published: boolean };
type AuditRow = {
  id: number;
  table_name: "plots" | "inquiries";
  record_id: string;
  changed_fields: Record<string, { old: unknown; new: unknown }>;
  created_at: string;
};
type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: "new" | "contacted" | "closed";
  created_at: string;
};

const statusText = { available: "متاحة", reserved: "محجوزة", sold: "مباعة" };

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ plot_q?: string; plot_status?: string; inquiry_q?: string; inquiry_status?: string; plot_page?: string; inquiry_page?: string }>;
}) {
  const [{ plot_q, plot_status, inquiry_q, inquiry_status, plot_page, inquiry_page }, { supabase, user }] = await Promise.all([
    searchParams,
    requireAdmin(),
  ]);
  const plotQuery = (plot_q ?? "").trim().slice(0, 80).toLocaleLowerCase("ar");
  const inquiryQuery = (inquiry_q ?? "").trim().slice(0, 120).toLocaleLowerCase("ar");
  const validPlotStatuses = ["available", "reserved", "sold"];
  const selectedPlotStatus: string = validPlotStatuses.includes(plot_status ?? "") ? (plot_status ?? "all") : "all";
  const validInquiryStatuses = ["new", "contacted", "closed"];
  const selectedInquiryStatus: string = validInquiryStatuses.includes(inquiry_status ?? "")
    ? (inquiry_status ?? "all")
    : "all";
  const [{ data: plotsData, error: plotsError }, { data: inquiriesData, error: inquiriesError }, { data: auditData, error: auditError }, { data: servicesData, error: servicesError }, { data: offersData, error: offersError }, { data: siteProfileData, error: siteProfileError }] = await Promise.all([
    supabase.from("plots").select("id,plot_number,block_number,area_m2,price,status,is_demo,is_published,title,description,location_label,google_maps_url,cover_image_url,gallery_images").order("block_number").order("plot_number"),
    supabase.from("inquiries").select("id,name,email,phone,message,status,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("admin_audit_logs").select("id,table_name,record_id,changed_fields,created_at").order("created_at", { ascending: false }).limit(30),
    supabase.from("services").select("id,title,description,sort_order,is_published").order("sort_order").order("created_at", { ascending: false }),
    supabase.from("offers").select("id,title,description,image_url,starts_at,ends_at,is_published").order("created_at", { ascending: false }),
    supabase.from("project_content").select("value").eq("key", "site_profile").maybeSingle(),
  ]);
  const plots = (plotsData ?? []) as PlotRow[];
  const inquiries = (inquiriesData ?? []) as InquiryRow[];
  const auditLogs = (auditData ?? []) as AuditRow[];
  const services = (servicesData ?? []) as ServiceRow[];
  const offers = (offersData ?? []) as OfferRow[];
  const siteProfile = (siteProfileData?.value ?? {}) as Record<string, string>;
  const profileValue = (key: string) => siteProfile[key] ?? "";
  const visiblePlots = plots.filter((plot) =>
    (selectedPlotStatus === "all" || plot.status === selectedPlotStatus) &&
    (!plotQuery ||
      plot.plot_number.toLocaleLowerCase("ar").includes(plotQuery) ||
      plot.block_number.toLocaleLowerCase("ar").includes(plotQuery)),
  );
  const visibleInquiries = inquiries.filter((inquiry) =>
    (selectedInquiryStatus === "all" || inquiry.status === selectedInquiryStatus) &&
    (!inquiryQuery ||
      inquiry.name.toLocaleLowerCase("ar").includes(inquiryQuery) ||
      inquiry.email.toLocaleLowerCase("ar").includes(inquiryQuery) ||
      (inquiry.phone ?? "").toLocaleLowerCase("ar").includes(inquiryQuery) ||
      inquiry.message.toLocaleLowerCase("ar").includes(inquiryQuery)),
  );
  const pageSize = 20;
  const parsePage = (value?: string) => {
    const parsed = Number(value ?? "1");
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
  };
  const plotPageCount = Math.max(1, Math.ceil(visiblePlots.length / pageSize));
  const inquiryPageCount = Math.max(1, Math.ceil(visibleInquiries.length / pageSize));
  const currentPlotPage = Math.min(parsePage(plot_page), plotPageCount);
  const currentInquiryPage = Math.min(parsePage(inquiry_page), inquiryPageCount);
  const pagedPlots = visiblePlots.slice((currentPlotPage - 1) * pageSize, currentPlotPage * pageSize);
  const pagedInquiries = visibleInquiries.slice((currentInquiryPage - 1) * pageSize, currentInquiryPage * pageSize);
  const pageHref = (section: "plots" | "inquiries", page: number) => {
    const params = new URLSearchParams();
    if (plot_q) params.set("plot_q", plot_q);
    if (selectedPlotStatus !== "all") params.set("plot_status", selectedPlotStatus);
    if (inquiry_q) params.set("inquiry_q", inquiry_q);
    if (selectedInquiryStatus !== "all") params.set("inquiry_status", selectedInquiryStatus);
    if (section === "plots") params.set("plot_page", String(page));
    if (section === "inquiries") params.set("inquiry_page", String(page));
    return `/admin?${params.toString()}#${section}`;
  };
  const count = (status: PlotRow["status"]) => plots.filter((plot) => plot.status === status).length;
  const newInquiriesCount = inquiries.filter((inquiry) => inquiry.status === "new").length;
  const publishedRealPlotsCount = plots.filter((plot) => plot.is_published && !plot.is_demo).length;
  const demoPlotsCount = plots.filter((plot) => plot.is_demo).length;
  const plotResetHref = `/admin?${new URLSearchParams({
    ...(inquiry_q ? { inquiry_q } : {}),
    ...(selectedInquiryStatus !== "all" ? { inquiry_status: selectedInquiryStatus } : {}),
  }).toString()}#plots`;
  const inquiryResetHref = `/admin?${new URLSearchParams({
    ...(plot_q ? { plot_q } : {}),
    ...(selectedPlotStatus !== "all" ? { plot_status: selectedPlotStatus } : {}),
  }).toString()}#inquiries`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4" aria-label="رأس لوحة الإدارة">
        <div className="flex items-center gap-4">
          <Image src="/awaed-logo.webp" alt="شعار عوايد" width={688} height={868} unoptimized className="h-[58px] w-auto object-contain" />
          <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-[#A98500]">AWAED · CONTROL PANEL</p>
          <h1 className="mt-1 text-3xl font-bold">لوحة تحكم الإدارة</h1>
          <p className="mt-1 text-sm text-ink-soft">{user.email}</p>
          </div>
        </div>
        <form action={signOut}><button className="rounded-xl border border-ink/20 px-4 py-2 text-sm font-semibold hover:bg-stone">تسجيل الخروج</button></form>
      </header>

      {(() => {
        const failedQueries = [
          ["قطع الأراضي", plotsError],
          ["الاستفسارات", inquiriesError],
          ["سجل التغييرات", auditError],
          ["الخدمات", servicesError],
          ["العروض", offersError],
          ["بيانات الموقع", siteProfileError],
        ].map(([label, error]) => error ? { label, code: typeof error === "object" && "code" in error && typeof error.code === "string" ? error.code : "QUERY_ERROR" } : null)
          .filter((item): item is { label: string; code: string } => item !== null);
        if (failedQueries.length === 0) return null;
        return (
          <section role="alert" aria-live="polite" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <h2 className="font-bold">تعذر تحميل بعض بيانات لوحة الإدارة</h2>
            <p className="mt-1">تم تحميل بقية الأقسام بشكل مستقل. الأقسام التي تحتاج إلى مراجعة:</p>
            <ul className="mt-3 space-y-2">
              {failedQueries.map(({ label, code }) => (
                <li key={label} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/70 px-3 py-2">
                  <span className="font-semibold">{label}</span>
                  <span className="font-mono text-xs" dir="ltr">{code}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-6">راجع صلاحيات Supabase وسياسات RLS والجداول المذكورة. لا تعرض تفاصيل قاعدة البيانات الحساسة للزوار.</p>
          </section>
        );
      })()}

      <nav aria-label="التنقل السريع في لوحة الإدارة" className="sticky top-0 z-20 -mx-4 mt-6 flex gap-2 overflow-x-auto border-y border-ink/10 bg-paper/95 px-4 py-3 text-sm shadow-sm backdrop-blur sm:static sm:mx-0 sm:flex-wrap sm:overflow-visible sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none"><a className="shrink-0 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium hover:bg-stone" href="#add-plot">+ إضافة قطعة</a><a className="shrink-0 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium hover:bg-stone" href="#plots">قطع الأراضي</a><a className="shrink-0 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium hover:bg-stone" href="#site-profile">بيانات الموقع</a><a className="shrink-0 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium hover:bg-stone" href="#services">الخدمات</a><a className="shrink-0 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium hover:bg-stone" href="#offers">العروض</a><a className="shrink-0 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium hover:bg-stone" href="#inquiries">الاستفسارات</a><a className="shrink-0 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium hover:bg-stone" href="#audit">سجل التغييرات</a></nav>
      <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="ملخص المشروع">
        <article className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink-soft">استفسارات جديدة (ضمن آخر 100)</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{newInquiriesCount}</p>
        </article>
        <article className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink-soft">قطع منشورة للعامة (غير تجريبية)</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{publishedRealPlotsCount}</p>
        </article>
        <article className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink-soft">سجلات تجريبية محفوظة</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{demoPlotsCount}</p>
        </article>
        {(["available", "reserved", "sold"] as const).map((status) => (
          <article key={status} className="rounded-2xl border border-ink/10 bg-white p-5">
            <p className="text-sm text-ink-soft">{statusText[status]}</p>
            <p className="mt-2 text-3xl font-bold tabular-nums">{count(status)}</p>
          </article>
        ))}
      </section>

      <section id="add-plot" className="mt-10 scroll-mt-24 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 id="add-plot-heading" className="text-xl font-bold">إضافة قطعة أرض</h2>
        <form action={createPlot} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input aria-label="رقم القطعة" name="plot_number" maxLength={40} required placeholder="رقم القطعة" className="rounded-lg border border-ink/20 px-3 py-2" />
          <input aria-label="رقم البلوك" name="block_number" maxLength={40} required placeholder="رقم البلوك" className="rounded-lg border border-ink/20 px-3 py-2" />
          <input aria-label="المساحة بالمتر المربع" name="area_m2" type="number" min="0.01" max="1000000" step="0.01" required placeholder="المساحة م²" className="rounded-lg border border-ink/20 px-3 py-2" />
          <input aria-label="السعر بالريال السعودي، اختياري" name="price" type="number" min="0" step="0.01" placeholder="السعر (اختياري)" className="rounded-lg border border-ink/20 px-3 py-2" />
          <select name="status" defaultValue="available" className="rounded-lg border border-ink/20 px-3 py-2">
            <option value="available">متاحة</option><option value="reserved">محجوزة</option><option value="sold">مباعة</option>
          </select>
          <label className="text-sm">عنوان العقار (اختياري)<input name="title" maxLength={160} placeholder="مثال: أرض سكنية في جدة" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" /></label>
          <label className="text-sm">الموقع الوصفي<input name="location_label" maxLength={240} placeholder="الحي أو المدينة" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" /></label>
          <label className="text-sm">رابط Google Maps<input name="google_maps_url" type="url" placeholder="https://maps.google.com/..." className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" /></label>
          <label className="text-sm sm:col-span-2 lg:col-span-3">وصف العقار<textarea name="description" maxLength={8000} rows={3} placeholder="اكتب وصفًا واضحًا للعقار ومميزاته..." className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" /></label>
          <label className="text-sm sm:col-span-2">رابط الصورة الرئيسية<input name="cover_image_url" type="url" placeholder="https://..." className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" /></label>
          <label className="text-sm sm:col-span-2">روابط صور المعرض (رابط في كل سطر، حتى 30)<textarea name="gallery_images" rows={3} placeholder="https://...&#10;https://..." className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" /></label>
          <label className="text-sm">رفع صورة رئيسية<input name="cover_file" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-xs"/></label>
          <label className="text-sm sm:col-span-2">رفع صور المعرض (حتى 30 صورة)<input name="gallery_files" type="file" multiple accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-xs"/></label>
          
          <label className="flex items-center gap-2 text-sm"><ConfirmPublishCheckbox defaultChecked={false} /> نشر للعامة</label>
          <AdminSubmitButton label="إضافة القطعة" pendingLabel="جارٍ الإضافة…" className="rounded-lg bg-ink px-4 py-2 font-semibold text-white hover:bg-sea sm:col-span-2 lg:col-span-5" />
        </form>
      </section>

      <section className="mt-8" aria-labelledby="plots-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="plots-heading" className="text-xl font-bold">إدارة قطع الأراضي</h2>
          <p className="text-sm text-ink-soft">عرض {visiblePlots.length} من أصل {plots.length} قطعة</p>
        </div>
        <form method="get" className="mt-4 flex flex-wrap gap-2">
          <input type="hidden" name="inquiry_q" value={inquiry_q ?? ""} />
          <input type="hidden" name="inquiry_status" value={selectedInquiryStatus} />
          <input type="hidden" name="inquiry_page" value="1" />
          <input name="plot_q" maxLength={80} defaultValue={plot_q ?? ""} placeholder="ابحث برقم القطعة أو البلوك" className="min-w-0 flex-1 rounded-lg border border-ink/20 px-3 py-2" />
          <select name="plot_status" defaultValue={selectedPlotStatus} className="rounded-lg border border-ink/20 px-3 py-2 text-sm">
            <option value="all">كل الحالات</option>
            <option value="available">متاحة</option>
            <option value="reserved">محجوزة</option>
            <option value="sold">مباعة</option>
          </select>
          <button className="rounded-lg border border-ink/20 px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea">بحث</button>
          <a href={plotResetHref} className="rounded-lg border border-ink/20 px-4 py-2 text-sm">مسح</a>
        </form>
        <div id="plots" className="mt-4 space-y-3">
          {pagedPlots.map((plot) => (
            <article key={plot.id} className="rounded-2xl border border-ink/10 bg-white p-4">
              <form action={updatePlot} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <input type="hidden" name="id" value={plot.id} />
                <label className="text-xs text-ink-soft">رقم القطعة<input name="plot_number" maxLength={40} required disabled={plot.is_demo} defaultValue={plot.plot_number} className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft">البلوك<input name="block_number" maxLength={40} required disabled={plot.is_demo} defaultValue={plot.block_number} className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft">المساحة م²<input name="area_m2" type="number" min="0.01" max="1000000" step="0.01" required disabled={plot.is_demo} defaultValue={plot.area_m2} className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft">السعر<input name="price" type="number" min="0" step="0.01" disabled={plot.is_demo} defaultValue={plot.price ?? ""} placeholder="غير محدد" className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft">الحالة<select name="status" disabled={plot.is_demo} defaultValue={plot.status} className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:bg-stone"><option value="available">متاحة</option><option value="reserved">محجوزة</option><option value="sold">مباعة</option></select></label>
                <label className="text-xs text-ink-soft sm:col-span-2 lg:col-span-3">عنوان العقار<input name="title" maxLength={160} disabled={plot.is_demo} defaultValue={plot.title ?? ""} placeholder="اسم أو عنوان العقار" className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft sm:col-span-2 lg:col-span-3">الموقع الوصفي<input name="location_label" maxLength={240} disabled={plot.is_demo} defaultValue={plot.location_label ?? ""} placeholder="الحي أو المدينة" className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft sm:col-span-2 lg:col-span-3">رابط Google Maps<input name="google_maps_url" type="url" disabled={plot.is_demo} defaultValue={plot.google_maps_url ?? ""} placeholder="https://maps.google.com/..." className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft sm:col-span-2 lg:col-span-6">وصف العقار<textarea name="description" rows={3} maxLength={8000} disabled={plot.is_demo} defaultValue={plot.description ?? ""} className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft sm:col-span-2 lg:col-span-3">رابط الصورة الرئيسية<input name="cover_image_url" type="url" disabled={plot.is_demo} defaultValue={plot.cover_image_url ?? ""} placeholder="https://..." className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft sm:col-span-2 lg:col-span-3">روابط صور المعرض (رابط في كل سطر)<textarea name="gallery_images" rows={3} disabled={plot.is_demo} defaultValue={(plot.gallery_images ?? []).join("\n")} className="mt-1 w-full rounded-lg border border-ink/20 px-2 py-2 text-sm text-ink disabled:bg-stone" /></label>
                <label className="text-xs text-ink-soft">استبدال الصورة الرئيسية<input name="cover_file" type="file" accept="image/jpeg,image/png,image/webp" disabled={plot.is_demo} className="mt-1 block w-full text-xs"/></label>
                <label className="text-xs text-ink-soft sm:col-span-2 lg:col-span-3">إضافة صور للمعرض<input name="gallery_files" type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={plot.is_demo} className="mt-1 block w-full text-xs"/></label>
                
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-1 text-xs text-ink-soft"><ConfirmPublishCheckbox disabled={plot.is_demo} defaultChecked={plot.is_published} /> منشورة</label>
                  {!plot.is_demo && <AdminSubmitButton label="حفظ" pendingLabel="جارٍ الحفظ…" className="rounded-lg bg-sea px-3 py-2 text-sm font-semibold text-white" />}
                </div>
              </form>
              {!plot.is_demo && (plot.cover_image_url || (plot.gallery_images ?? []).length > 0) && <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[...(plot.cover_image_url ? [plot.cover_image_url] : []), ...(plot.gallery_images ?? [])].map((imageUrl,index)=><div key={imageUrl} className="overflow-hidden rounded-xl border border-ink/10">
                  <img src={imageUrl} alt={`صورة العقار ${plot.plot_number} رقم ${index+1}`} loading="lazy" className="aspect-[4/3] w-full object-cover"/>
                  <form action={removePropertyImage} className="p-2"><input type="hidden" name="plot_id" value={plot.id}/><input type="hidden" name="image_url" value={imageUrl}/><ConfirmSubmitButton label="حذف الصورة" confirmation="هل تريد حذف هذه الصورة نهائيًا؟" className="text-xs font-semibold text-red-700 hover:underline"/></form>
                </div>)}
              </div>}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-ink-soft">{plot.is_demo ? "بيانات تجريبية — ليست بيانات بيع فعلية" : "سجل بيانات"} · {plot.is_published ? "منشورة للعامة" : "غير منشورة"}</p>
                {plot.is_demo ? (
                  <span className="text-xs text-ink-soft">البيانات التجريبية محمية من الحذف</span>
                ) : (
                  <form action={deletePlot}>
                    <input type="hidden" name="id" value={plot.id} />
                    <ConfirmSubmitButton label="حذف القطعة" confirmation="هل أنت متأكد من حذف هذه القطعة؟ لا يمكن التراجع عن هذا الإجراء." className="text-xs font-semibold text-red-700 hover:underline" />
                  </form>
                )}
              </div>
            </article>
          ))}
          {visiblePlots.length === 0 && <div className="rounded-xl border border-dashed border-ink/20 p-6 text-center text-sm text-ink-soft"><p>{plots.length === 0 ? "لا توجد قطع في قاعدة البيانات حتى الآن." : "لا توجد قطع تطابق البحث."}</p>{plots.length === 0 && <a href="#add-plot" className="mt-3 inline-block rounded-lg bg-ink px-4 py-2 font-semibold text-white">إضافة أول قطعة</a>}</div>}
        </div>
        {visiblePlots.length > pageSize && <nav aria-label="صفحات قطع الأراضي" className="mt-4 flex items-center justify-between gap-3 text-sm"><span className="text-ink-soft">صفحة {currentPlotPage} من {plotPageCount}</span><div className="flex gap-2"><a aria-disabled={currentPlotPage === 1} className={`rounded-lg border px-3 py-2 ${currentPlotPage === 1 ? "pointer-events-none opacity-40" : "hover:bg-stone"}`} href={pageHref("plots", Math.max(1, currentPlotPage - 1))}>السابق</a><a aria-disabled={currentPlotPage === plotPageCount} className={`rounded-lg border px-3 py-2 ${currentPlotPage === plotPageCount ? "pointer-events-none opacity-40" : "hover:bg-stone"}`} href={pageHref("plots", Math.min(plotPageCount, currentPlotPage + 1))}>التالي</a></div></nav>}
      </section>

      <section id="site-profile" className="mt-10 rounded-2xl border border-ink/10 bg-white p-5" aria-labelledby="site-profile-heading">
        <h2 id="site-profile-heading" className="text-xl font-bold">بيانات الشركة والتواصل</h2>
        <p className="mt-2 text-sm text-ink-soft">تظهر البيانات المعتمدة في واجهة الموقع. اترك الحقول غير المتوفرة فارغة بدل إدخال بيانات غير مؤكدة.</p>
        <form action={updateSiteProfile} className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">اسم الشركة بالعربية<input name="company_name_ar" maxLength={160} defaultValue={profileValue("company_name_ar")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">اسم الشركة بالإنجليزية<input name="company_name_en" maxLength={160} defaultValue={profileValue("company_name_en")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">نبذة بالعربية<textarea name="about_ar" maxLength={2000} rows={3} defaultValue={profileValue("about_ar")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">About in English<textarea name="about_en" maxLength={2000} rows={3} defaultValue={profileValue("about_en")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رقم الهاتف<input name="phone" type="tel" maxLength={40} defaultValue={profileValue("phone")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">البريد الإلكتروني<input name="email" type="email" maxLength={254} defaultValue={profileValue("email")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رقم WhatsApp بصيغة دولية<input name="whatsapp" type="tel" maxLength={40} defaultValue={profileValue("whatsapp")} placeholder="+9665..." className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">العنوان بالعربية<input name="address_ar" maxLength={240} defaultValue={profileValue("address_ar")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">Address in English<input name="address_en" maxLength={240} defaultValue={profileValue("address_en")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">Instagram URL<input name="instagram" type="url" defaultValue={profileValue("instagram")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">X URL<input name="x" type="url" defaultValue={profileValue("x")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">Snapchat URL<input name="snapchat" type="url" defaultValue={profileValue("snapchat")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">LinkedIn URL<input name="linkedin" type="url" defaultValue={profileValue("linkedin")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <AdminSubmitButton label="حفظ بيانات الموقع" pendingLabel="جارٍ الحفظ…" className="rounded-lg bg-ink px-4 py-3 font-semibold text-white sm:col-span-2"/>
        </form>
      </section>

      <section id="services" className="mt-10" aria-labelledby="services-heading">
        <div className="flex flex-wrap items-end justify-between gap-2"><h2 id="services-heading" className="text-xl font-bold">إدارة الخدمات</h2><p className="text-sm text-ink-soft">{services.length} خدمة</p></div>
        <form action={createService} className="mt-4 grid gap-3 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2">
          <label className="text-sm">اسم الخدمة<input name="title" minLength={3} maxLength={160} required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">ترتيب العرض<input name="sort_order" type="number" min="0" max="100000" defaultValue="0" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">وصف الخدمة<textarea name="description" minLength={10} maxLength={4000} rows={3} required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_published"/> نشر الخدمة</label>
          <AdminSubmitButton label="إضافة الخدمة" pendingLabel="جارٍ الإضافة…" className="rounded-lg bg-ink px-4 py-2 font-semibold text-white"/>
        </form>
        <div className="mt-4 space-y-3">{services.map((service)=><article key={service.id} className="rounded-2xl border border-ink/10 bg-white p-4">
          <form action={updateService} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="id" value={service.id}/>
            <label className="text-xs text-ink-soft">اسم الخدمة<input name="title" required minLength={3} maxLength={160} defaultValue={service.title} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="text-xs text-ink-soft">ترتيب العرض<input name="sort_order" type="number" min="0" max="100000" defaultValue={service.sort_order} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="text-xs text-ink-soft sm:col-span-2">وصف الخدمة<textarea name="description" required minLength={10} maxLength={4000} rows={3} defaultValue={service.description} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="is_published" defaultChecked={service.is_published}/> منشورة للعامة</label>
            <div className="flex flex-wrap gap-3"><AdminSubmitButton label="حفظ التعديلات" pendingLabel="جارٍ الحفظ…" className="rounded-lg bg-sea px-3 py-2 text-sm font-semibold text-white"/></div>
          </form>
          <form action={deleteService} className="mt-2"><input type="hidden" name="id" value={service.id}/><ConfirmSubmitButton label="حذف الخدمة" confirmation="هل تريد حذف هذه الخدمة؟" className="text-xs font-semibold text-red-700 hover:underline"/></form>
        </article>)}{services.length===0&&<p className="rounded-xl border border-dashed border-ink/20 p-5 text-sm text-ink-soft">لم تتم إضافة خدمات إلى نظام الإدارة بعد.</p>}</div>
      </section>

      <section id="offers" className="mt-10" aria-labelledby="offers-heading">
        <div className="flex flex-wrap items-end justify-between gap-2"><h2 id="offers-heading" className="text-xl font-bold">إدارة العروض العقارية</h2><p className="text-sm text-ink-soft">{offers.length} عرض</p></div>
        <form action={createOffer} className="mt-4 grid gap-3 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2">
          <label className="text-sm">عنوان العرض<input name="title" minLength={3} maxLength={160} required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رابط صورة العرض<input name="image_url" type="url" placeholder="https://..." className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">بداية العرض<input name="starts_at" type="date" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">نهاية العرض<input name="ends_at" type="date" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">تفاصيل العرض<textarea name="description" minLength={10} maxLength={4000} rows={3} required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_published"/> نشر العرض</label>
          <AdminSubmitButton label="إضافة العرض" pendingLabel="جارٍ الإضافة…" className="rounded-lg bg-ink px-4 py-2 font-semibold text-white"/>
        </form>
        <div className="mt-4 space-y-3">{offers.map((offer)=><article key={offer.id} className="rounded-2xl border border-ink/10 bg-white p-4">
          <form action={updateOffer} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="id" value={offer.id}/>
            <label className="text-xs text-ink-soft">عنوان العرض<input name="title" required minLength={3} maxLength={160} defaultValue={offer.title} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="text-xs text-ink-soft">رابط الصورة<input name="image_url" type="url" defaultValue={offer.image_url??""} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="text-xs text-ink-soft">بداية العرض<input name="starts_at" type="date" defaultValue={offer.starts_at??""} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="text-xs text-ink-soft">نهاية العرض<input name="ends_at" type="date" defaultValue={offer.ends_at??""} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="text-xs text-ink-soft sm:col-span-2">تفاصيل العرض<textarea name="description" required minLength={10} maxLength={4000} rows={3} defaultValue={offer.description} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"/></label>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="is_published" defaultChecked={offer.is_published}/> منشور للعامة</label>
            <AdminSubmitButton label="حفظ التعديلات" pendingLabel="جارٍ الحفظ…" className="rounded-lg bg-sea px-3 py-2 text-sm font-semibold text-white"/>
          </form>
          <form action={deleteOffer} className="mt-2"><input type="hidden" name="id" value={offer.id}/><ConfirmSubmitButton label="حذف العرض" confirmation="هل تريد حذف هذا العرض؟" className="text-xs font-semibold text-red-700 hover:underline"/></form>
        </article>)}{offers.length===0&&<p className="rounded-xl border border-dashed border-ink/20 p-5 text-sm text-ink-soft">لم تتم إضافة عروض إلى نظام الإدارة بعد.</p>}</div>
      </section>

      <section className="mt-10" aria-labelledby="inquiries-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="inquiries-heading" className="text-xl font-bold">الاستفسارات والطلبات</h2>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-ink-soft">عرض {visibleInquiries.length} من آخر 100 استفسار · جديد: {inquiries.filter((item) => item.status === "new").length} · تم التواصل: {inquiries.filter((item) => item.status === "contacted").length} · مغلق: {inquiries.filter((item) => item.status === "closed").length}</p>
            <a href={selectedInquiryStatus === "all" ? "/admin/inquiries/export" : `/admin/inquiries/export?status=${selectedInquiryStatus}` } className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-sea">تصدير CSV (حسب التصفية، حتى 1000)</a>
          </div>
        </div>
        <form id="bulk-inquiry-status" action={bulkUpdateInquiryStatus} className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-white p-3"><label htmlFor="bulk-status" className="text-sm font-medium">تغيير حالة المحدد</label><select id="bulk-status" name="bulk_status" defaultValue="contacted" className="rounded-lg border border-ink/20 px-3 py-2 text-sm"><option value="new">جديد</option><option value="contacted">تم التواصل</option><option value="closed">مغلق</option></select><AdminSubmitButton label="تحديث المحدد" pendingLabel="جارٍ التحديث…" className="rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white" /><span className="text-xs text-ink-soft">حدد الاستفسارات من القائمة أدناه (حتى 100)</span></form>
        <form method="get" className="mt-4 grid gap-2 sm:grid-cols-[1fr_12rem_auto_auto]">
          <input type="hidden" name="plot_q" value={plot_q ?? ""} />
          <input type="hidden" name="plot_status" value={selectedPlotStatus} />
          <input type="hidden" name="plot_page" value="1" />
          <input name="inquiry_q" maxLength={120} defaultValue={inquiry_q ?? ""} placeholder="ابحث بالاسم أو البريد أو الجوال أو الرسالة" className="min-w-0 rounded-lg border border-ink/20 px-3 py-2" />
          <select name="inquiry_status" defaultValue={selectedInquiryStatus} className="rounded-lg border border-ink/20 px-3 py-2 text-sm">
            <option value="all">كل الحالات</option>
            <option value="new">جديد</option>
            <option value="contacted">تم التواصل</option>
            <option value="closed">مغلق</option>
          </select>
          <button className="rounded-lg border border-ink/20 px-4 py-2 text-sm font-semibold">تصفية</button>
          <a href={inquiryResetHref} className="rounded-lg border border-ink/20 px-4 py-2 text-sm">مسح</a>
        </form>
        <div id="inquiries" className="mt-4 space-y-3">
          {pagedInquiries.map((inquiry) => (
            <article key={inquiry.id} className="rounded-2xl border border-ink/10 bg-white p-5"><label className="mb-3 flex items-center gap-2 text-xs font-medium text-ink-soft"><input type="checkbox" form="bulk-inquiry-status" name="inquiry_ids" value={inquiry.id} aria-label={`تحديد استفسار ${inquiry.name}`} /> تحديد للتحديث الجماعي</label>
              <div className="flex flex-wrap justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{inquiry.name}</h3><span className={"rounded-full px-2 py-1 text-xs font-semibold " + (inquiry.status === "new" ? "bg-amber-100 text-amber-900" : inquiry.status === "contacted" ? "bg-sky-100 text-sky-900" : "bg-stone text-ink")}>{inquiry.status === "new" ? "جديد" : inquiry.status === "contacted" ? "تم التواصل" : "مغلق"}</span></div>
                <time dateTime={inquiry.created_at} className="text-xs text-ink-soft">{new Date(inquiry.created_at).toLocaleString("ar-SA", { timeZone: "Asia/Riyadh", dateStyle: "medium", timeStyle: "short" })}</time>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft" dir="ltr">
                <a href={`mailto:${inquiry.email}`} className="font-medium text-sea underline-offset-4 hover:underline">{inquiry.email}</a><CopyValueButton value={inquiry.email} label="البريد" />
                {inquiry.phone && <><a href={`tel:${inquiry.phone}`} className="font-medium text-sea underline-offset-4 hover:underline">{inquiry.phone}</a><CopyValueButton value={inquiry.phone} label="رقم الجوال" /></>}
              </div>
              <details className="mt-3 rounded-lg border border-ink/10 p-3"><summary className="cursor-pointer text-sm font-semibold">عرض تفاصيل الاستفسار</summary><p className="mt-3 whitespace-pre-wrap text-sm">{inquiry.message}</p></details>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent("استفسار مخطط عوايد")}`} className="rounded-lg bg-sea px-3 py-2 text-sm font-semibold text-white hover:bg-ink">الرد عبر البريد</a>
                {inquiry.phone && <a href={`tel:${inquiry.phone}`} className="rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold hover:bg-stone">اتصال هاتفي</a>}
              </div>
              <form action={updateInquiryStatus} className="mt-4 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={inquiry.id} />
                <label className="text-xs text-ink-soft" htmlFor={`inquiry-${inquiry.id}`}>حالة الطلب</label>
                <select id={`inquiry-${inquiry.id}`} name="status" defaultValue={inquiry.status} className="rounded-lg border border-ink/20 px-3 py-2 text-sm"><option value="new">جديد</option><option value="contacted">تم التواصل</option><option value="closed">مغلق</option></select>
                <AdminSubmitButton label="تحديث" pendingLabel="جارٍ التحديث…" className="rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold" />
              </form>
            </article>
          ))}
          {visibleInquiries.length === 0 && <div className="rounded-xl border border-dashed border-ink/20 p-6 text-center text-sm text-ink-soft"><p>{inquiries.length === 0 ? "لا توجد استفسارات مسجلة حتى الآن." : "لا توجد استفسارات تطابق عوامل التصفية."}</p>{inquiries.length === 0 && <a href="#plots" className="mt-3 inline-block rounded-lg border border-ink/20 px-4 py-2 font-semibold">العودة إلى قطع الأراضي</a>}</div>}
        </div>
        {visibleInquiries.length > pageSize && <nav aria-label="صفحات الاستفسارات" className="mt-4 flex items-center justify-between gap-3 text-sm"><span className="text-ink-soft">صفحة {currentInquiryPage} من {inquiryPageCount} · آخر 100 استفسار فقط</span><div className="flex gap-2"><a aria-disabled={currentInquiryPage === 1} className={`rounded-lg border px-3 py-2 ${currentInquiryPage === 1 ? "pointer-events-none opacity-40" : "hover:bg-stone"}`} href={pageHref("inquiries", Math.max(1, currentInquiryPage - 1))}>السابق</a><a aria-disabled={currentInquiryPage === inquiryPageCount} className={`rounded-lg border px-3 py-2 ${currentInquiryPage === inquiryPageCount ? "pointer-events-none opacity-40" : "hover:bg-stone"}`} href={pageHref("inquiries", Math.min(inquiryPageCount, currentInquiryPage + 1))}>التالي</a></div></nav>}
      </section>

      <section id="audit" className="mt-10 scroll-mt-24" aria-labelledby="audit-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="audit-heading" className="text-xl font-bold">سجل تغييرات الإدارة</h2>
          <p className="text-sm text-ink-soft">آخر 30 تغييرًا مسجلًا</p>
        </div>
        {auditError ? <p role="status" className="mt-3 rounded-xl border border-dashed border-ink/20 p-4 text-sm text-ink-soft">سجل التغييرات غير متاح. تأكد من تطبيق ترحيل سجل التدقيق.</p> : auditLogs.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-ink/20 p-4 text-sm text-ink-soft">لا توجد تغييرات مسجلة حتى الآن.</p> : <div className="mt-4 space-y-3">{auditLogs.map((log) => <article key={log.id} className="rounded-xl border border-ink/10 bg-white p-4"><div className="flex flex-wrap justify-between gap-2 text-sm"><strong>{log.table_name === "plots" ? "تغيير بيانات قطعة" : "تحديث حالة استفسار"}</strong><time dateTime={log.created_at} className="text-xs text-ink-soft">{new Date(log.created_at).toLocaleString("ar-SA", { timeZone: "Asia/Riyadh", dateStyle: "medium", timeStyle: "short" })}</time></div><p className="mt-1 text-xs text-ink-soft" dir="ltr">{log.record_id}</p><pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-paper p-3 text-xs" dir="ltr">{JSON.stringify(log.changed_fields, null, 2)}</pre></article>)}</div>}
      </section>
    </main>
  );
}
