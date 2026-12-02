"use client";

import { PlotMap } from "./PlotMap";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";

export function MasterplanViewer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.masterplan;
  const ar = locale === "ar";
  const labels = {
    zoomIn: ar ? "تكبير" : "Zoom in",
    zoomOut: ar ? "تصغير" : "Zoom out",
    reset: ar ? "إعادة ضبط العرض" : "Reset view",
    zoomLevel: ar ? "مستوى التكبير" : "Zoom level",
    group: ar ? "أدوات تكبير الخريطة" : "Map zoom controls",
    attribution: "Awaed Real Estate",
    demoOverlay: ar ? "المخطط الأصلي — بيانات القطع قيد الإضافة" : "Original masterplan — parcel data pending",
  };

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-[#DCE5EB] bg-white p-5 shadow-[0_18px_50px_-38px_rgba(16,44,42,.35)] sm:p-7">
        <p className="text-xs font-bold tracking-[.16em] text-[#A98500]">{ar ? "مخطط عوايد العقارية" : "AWAED REAL ESTATE MASTERPLAN"}</p>
        <h2 className="mt-2 text-xl font-bold text-[#174D70]">{ar ? "استكشف المخطط" : "Explore the masterplan"}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-[#456074]">{ar ? "استعرض صورة المخطط الأصلية مع إمكانية التكبير والتصغير وتحريك الصورة. ستتم إضافة بيانات القطع التفصيلية عند توفرها." : "View the original masterplan image with zoom and pan controls. Detailed parcel information will be added when verified data is available."}</p>
        <p className="mt-3 rounded-xl bg-[#f3f6f1] px-4 py-3 text-xs leading-6 text-[#61756b]">
          {ar ? "للتنقل بلوحة المفاتيح: استخدم الأسهم لتحريك الصورة، و + أو - للتكبير والتصغير، و Home لإعادة ضبط العرض." : "Keyboard: use the arrow keys to pan, + or - to zoom, and Home to reset the view."}
        </p>
      </section>
      <section className="overflow-hidden rounded-3xl border border-[#DCE5EB] bg-white shadow-[0_20px_60px_-42px_rgba(16,44,42,.4)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EEF2] px-4 py-4 sm:px-6">
          <div><h3 className="font-bold text-[#174D70]">{ar ? "الصورة الجوية للمخطط" : "Aerial masterplan"}</h3><p className="mt-1 text-xs text-[#456074]">{ar ? "استخدم أزرار التكبير أو اسحب الصورة لاستكشاف التفاصيل" : "Use zoom controls or drag the image to inspect details"}</p></div>
          <span className="rounded-full bg-[#f3f6f1] px-3 py-1.5 text-xs font-semibold text-[#61756b]">{ar ? "الصورة الأصلية" : "Source image"}</span>
        </div>
        <div className="bg-[#e9eee8] p-2 sm:p-4"><PlotMap ariaLabel={ar ? "صورة المخطط العقاري" : "Real estate masterplan image"} controlsLabels={labels} /></div>
        <div className="grid gap-3 border-t border-[#E8EEF2] p-4 sm:grid-cols-3 sm:p-5">
          <Landmark title={ar ? "المسجد" : "Mosque"} color="#8ab36c" description={ar ? "الموقع محدد في الصورة الأصلية" : "Marked on the source image"} />
          <Landmark title={ar ? "الحضانة" : "Nursery"} color="#d88ab6" description={ar ? "الموقع محدد في الصورة الأصلية" : "Marked on the source image"} />
          <Landmark title={ar ? "المركز التجاري" : "Commercial center"} color="#637b96" description={ar ? "الموقع محدد في الصورة الأصلية" : "Marked on the source image"} />
        </div>
      </section>
      <div className="rounded-2xl border border-[#e6ddc9] bg-[#fbf8f1] px-5 py-4 text-sm leading-7 text-[#756b59]">{ar ? "تنويه: أرقام القطع ومساحاتها الظاهرة في الصورة هي المرجع البصري الحالي. لم تتم إضافة أسعار أو حالات بيع أو حدود تفاعلية للقطع لعدم توفر سجل بيانات معتمد حتى الآن." : "Note: Parcel numbers and areas shown in the image are the current visual reference. Prices, sales statuses, and clickable parcel boundaries are not yet configured because verified inventory data has not been provided."}</div>
      <div className="rounded-2xl border border-[#e0e7df] bg-[#f2f5f0] px-5 py-4 text-sm text-[#65776d]"><p>{t.schematicNote}</p></div>
    </div>
  );
}

function Landmark({ title, color, description }: { title: string; color: string; description: string }) {
  return <div className="flex items-center gap-3 rounded-2xl bg-[#f7f9f6] p-4"><span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: color }} /><div><p className="text-sm font-bold text-[#174D70]">{title}</p><p className="mt-1 text-xs text-[#456074]">{description}</p></div></div>;
}
