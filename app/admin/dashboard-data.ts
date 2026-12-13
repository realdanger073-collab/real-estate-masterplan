import type { requireAdmin } from "@/lib/supabase/admin";

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
export type DashboardParams = Record<string, string | string[] | undefined>;

export const plotStatuses = { available: "متاحة", reserved: "محجوزة", sold: "مباعة", not_offered: "غير مطروحة" };
export const inquiryStatuses = { new: "جديد", contacted: "تم التواصل", closed: "مغلق" };
export const plotSorts = { number: "البلوك ورقم القطعة", area: "الأكبر مساحة", price: "الأعلى سعرًا", recent: "آخر تحديث" };
export const inquirySorts = { recent: "الأحدث", oldest: "الأقدم", name: "اسم العميل" };
export const contentSorts = { default: "الترتيب المعتمد", title: "الاسم" };
export const pageSize = 20;

export type PlotRow = {
  id: string; project_key?: string; plot_number: string; block_number: string; area_m2: number; price: number | null;
  status: keyof typeof plotStatuses; is_demo: boolean; is_published: boolean;
  title: string | null; description: string | null; location_label: string | null;
  google_maps_url: string | null; cover_image_url: string | null; gallery_images: string[] | null;
  geometry: Record<string, unknown> | null; geometry_version: number; updated_at: string;
};
export type InquiryRow = {
  id: string; name: string; email: string | null; phone: string | null; message: string;
  status: keyof typeof inquiryStatuses; created_at: string;
  utm_source: string | null; utm_medium: string | null; utm_campaign: string | null; utm_content: string | null;
};
export type ServiceRow = { id: string; title: string; description: string; sort_order: number; is_published: boolean };
export type OfferRow = {
  id: string; title: string; description: string; image_url: string | null;
  starts_at: string | null; ends_at: string | null; is_published: boolean;
};

export function parameter(params: DashboardParams, name: string) {
  return typeof params[name] === "string" ? params[name] : "";
}

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function plotId(params: DashboardParams) {
  const value = parameter(params, "id");
  return uuid.test(value) ? value : "";
}

function known<T extends string>(value: string, options: Record<T, string>, fallback: T): T {
  return Object.hasOwn(options, value) ? value as T : fallback;
}

export function tableFilters(params: DashboardParams, section: string) {
  const inquiries = section === "inquiries";
  const status = parameter(params, "status") || parameter(params, inquiries ? "inquiry_status" : "plot_status");
  const q = (parameter(params, "q") || parameter(params, inquiries ? "inquiry_q" : "plot_q")).trim().slice(0, 120);
  const sort = parameter(params, "sort");
  const rawPage = Number(parameter(params, "page") || parameter(params, inquiries ? "inquiry_page" : "plot_page"));
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 100_000) : 1;
  let normalizedStatus = known(status, { all: "الكل", ...plotStatuses }, "all") as string;
  let normalizedSort = known(sort, plotSorts, "number") as string;
  if (inquiries) {
    normalizedStatus = known(status, { all: "الكل", ...inquiryStatuses }, "all");
    normalizedSort = known(sort, inquirySorts, "recent");
  } else if (section === "content") {
    normalizedStatus = known<"all" | "published" | "draft">(status, { all: "الكل", published: "منشور", draft: "مسودة" }, "all");
    normalizedSort = known(sort, contentSorts, "default");
  }
  return { q, status: normalizedStatus, sort: normalizedSort, page };
}
export type TableFilters = ReturnType<typeof tableFilters>;

function pattern(value: string) {
  return JSON.stringify(`%${value.replace(/[\\%_]/g, "\\$&")}%`);
}

type QueryPage = { count: number | null; error: { code: string } | null };

async function paged<T extends QueryPage>(page: number, fetchPage: (first: number, last: number) => PromiseLike<T>) {
  let result = await fetchPage((page - 1) * pageSize, page * pageSize - 1);
  if (page > 1 && result.error?.code === "PGRST103") {
    page = 1;
    result = await fetchPage(0, pageSize - 1);
  }
  const lastPage = Math.max(1, Math.ceil((result.count ?? 0) / pageSize));
  if (!result.error && page > lastPage) {
    page = lastPage;
    result = await fetchPage((page - 1) * pageSize, page * pageSize - 1);
  }
  return { ...result, page };
}

export function getPlots(supabase: AdminClient, filters: TableFilters, section: "plots" | "media" | "masterplan", salesOnly = false) {
  const query = supabase.from("plots").select(
    "id,project_key,plot_number,block_number,title,area_m2,price,status,is_demo,is_published,cover_image_url,gallery_images,geometry_version,updated_at",
    { count: "exact" },
  );
  if (section !== "plots" || salesOnly) query.eq("is_demo", false);
  if (salesOnly) query.eq("is_published", true);
  if (filters.status !== "all") query.eq("status", filters.status);
  if (filters.q) query.or(["plot_number", "block_number", "title"].map((column) => `${column}.ilike.${pattern(filters.q)}`).join(","));
  switch (filters.sort) {
    case "area": query.order("area_m2", { ascending: false }); break;
    case "price": query.order("price", { ascending: false, nullsFirst: false }); break;
    case "recent": query.order("updated_at", { ascending: false }); break;
    default: query.order("block_number").order("plot_number");
  }
  query.order("id");
  return paged(filters.page, (first, last) => query.range(first, last));
}

export function getInquiries(supabase: AdminClient, filters: TableFilters) {
  const query = supabase.from("inquiries").select("id,name,email,phone,message,status,created_at,utm_source,utm_medium,utm_campaign,utm_content", { count: "exact" });
  if (filters.status !== "all") query.eq("status", filters.status);
  if (filters.q) query.or(["name", "email", "phone", "message"].map((column) => `${column}.ilike.${pattern(filters.q)}`).join(","));
  if (filters.sort === "name") query.order("name");
  else query.order("created_at", { ascending: filters.sort === "oldest" });
  query.order("id");
  return paged(filters.page, (first, last) => query.range(first, last));
}

export function getContent(supabase: AdminClient, table: "services" | "offers", filters: TableFilters) {
  const query = supabase.from(table).select("*", { count: "exact" });
  if (filters.status !== "all") query.eq("is_published", filters.status === "published");
  if (filters.q) query.or(["title", "description"].map((column) => `${column}.ilike.${pattern(filters.q)}`).join(","));
  if (filters.sort === "title") query.order("title");
  else if (table === "services") query.order("sort_order").order("created_at", { ascending: false });
  else query.order("created_at", { ascending: false });
  query.order("id");
  return paged(filters.page, (first, last) => query.range(first, last));
}

export async function getMetrics(supabase: AdminClient) {
  const realPlots = () => supabase.from("plots").select("id", { head: true, count: "exact" }).eq("is_demo", false);
  const inquiries = () => supabase.from("inquiries").select("id", { head: true, count: "exact" });
  const metrics = [
    { label: "العقارات الفعلية", value: realPlots() },
    { label: "العقارات المنشورة", value: realPlots().eq("is_published", true) },
    { label: "الاستفسارات المسجلة", value: inquiries() },
    { label: "الاستفسارات الجديدة", value: inquiries().eq("status", "new") },
    { label: "أراضٍ متاحة", value: realPlots().eq("status", "available") },
    { label: "أراضٍ محجوزة", value: realPlots().eq("status", "reserved") },
    { label: "أراضٍ مباعة", value: realPlots().eq("status", "sold") },
    { label: "أراضٍ غير مطروحة", value: realPlots().eq("status", "not_offered") },
  ];
  return Promise.all(metrics.map(async ({ label, value }) => {
    const { count, error } = await value;
    return { label, value: error ? null : count };
  }));
}
