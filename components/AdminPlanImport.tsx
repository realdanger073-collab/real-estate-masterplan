"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { planImportAction, type PlanImportState } from "@/app/admin/plan-import-actions";
import { DOHA_PROJECT } from "@/lib/parcel-plan";

const initial: PlanImportState = { status: "idle" };
const field = "mt-1 block w-full rounded-lg border border-stone px-3 py-2";

// This drawing uses the supplied coordinates only and makes no map API request.
function BoundaryPreview({ source }: { source: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    type Ring = [number, number][];
    const polygons: Ring[][] = JSON.parse(source).features.flatMap(({ geometry }: {
      geometry: { type: "Polygon" | "MultiPolygon"; coordinates: Ring[] | Ring[][] };
    }) => geometry.type === "Polygon" ? [geometry.coordinates as Ring[]] : geometry.coordinates as Ring[][]);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const polygon of polygons) for (const ring of polygon) for (const [x, y] of ring) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    const width = context.canvas.width, height = context.canvas.height;
    const longitudeScale = Math.max(0.01, Math.cos((minY + maxY) * Math.PI / 360));
    const scale = Math.min((width - 32) / ((maxX - minX) * longitudeScale), (height - 32) / (maxY - minY));
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#F7CE1C66";
    context.strokeStyle = "#042A46";
    context.lineWidth = 1.5;
    for (const polygon of polygons) {
      context.beginPath();
      for (const ring of polygon) {
        ring.forEach(([x, y], index) => {
          const posX = width / 2 + (x - (minX + maxX) / 2) * scale * longitudeScale;
          const posY = height / 2 - (y - (minY + maxY) / 2) * scale;
          if (index === 0) context.moveTo(posX, posY);
          else context.lineTo(posX, posY);
        });
        context.closePath();
      }
      context.fill("evenodd");
      context.stroke();
    }
  }, [source]);
  return <canvas ref={canvas} width={800} height={320} role="img" aria-label="معاينة حدود الدفعة دون خريطة أساس" className="w-full rounded-lg border border-stone bg-[#F6F8FA]" />;
}

export function AdminPlanImport() {
  const [state, action, pending] = useActionState(planImportAction, initial);
  const [geojson, setGeojson] = useState("");
  const [project, setProject] = useState(DOHA_PROJECT);
  const [uploadError, setUploadError] = useState("");
  const [previewInput, setPreviewInput] = useState({ geojson: "", project: "" });
  const validPreview = state.status === "preview" && previewInput.geojson === geojson && previewInput.project === project;
  return (
    <details className="rounded-2xl border border-stone bg-white p-4">
      <summary className="cursor-pointer font-bold">استيراد مخطط GeoJSON</summary>
      <form action={action} className="mt-4 space-y-3" aria-busy={pending}>
        <p className="text-sm text-ink-soft">يُربط الملف بسجلات القطع الحالية حسب المشروع والبلوك والرقم. التحويل إلى WGS84 واعتماد المصدر المساحي مطلوبان قبل الحفظ.</p>
        <label className="block text-sm font-semibold">معرّف المشروع<input name="project" dir="ltr" maxLength={64} required className={field} value={project} onChange={e => setProject(e.target.value)} /></label>
        <label className="block text-sm font-semibold">تحميل ملف GeoJSON<input type="file" className={field} accept=".geojson,.json,application/geo+json,application/json" onChange={async e => {
          const file = e.target.files?.[0];
          if (!file) return;
          setUploadError("");
          setGeojson("");
          if (file.size > 300_000) { setUploadError("الحد الأقصى للملف 300 كيلوبايت."); return; }
          try { setGeojson(await file.text()); } catch { setUploadError("تعذر قراءة الملف."); }
        }} /></label>
        <label className="block text-sm font-semibold">محتوى GeoJSON<textarea className={field + " font-mono"} dir="ltr" name="geojson" rows={6} required maxLength={300000} value={geojson} onChange={e => setGeojson(e.target.value)} /></label>
        {uploadError && <p role="alert" className="text-sm text-red-800">{uploadError}</p>}
        <button type="submit" name="mode" value="preview" disabled={pending} onClick={() => setPreviewInput({ geojson, project })} className="rounded-lg bg-ink px-4 py-2 font-semibold text-white">معاينة والتحقق</button>
        {validPreview && <>
          <input type="hidden" name="validated_digest" value={state.digest} />
          <p role="status" className="font-semibold">تم التحقق من تطابق {state.matches?.length} قطعة.</p>
          <BoundaryPreview source={geojson} />
          <ul className="max-h-52 overflow-y-auto rounded-lg bg-[#F6F8FA] p-3 text-sm">
            {state.matches?.map(match => <li key={JSON.stringify([match.block, match.number])}>بلوك {match.block} · قطعة {match.number}{match.replaces ? " · استبدال حدود مسجلة" : ""}</li>)}
          </ul>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="survey_confirmation" /> أؤكد اعتماد الإحداثيات ونظام WGS84 من المصدر المساحي.</label>
          {state.matches?.some(match => match.replaces) && <label className="flex gap-2 text-sm"><input type="checkbox" name="replace_confirmation" /> أوافق على استبدال الحدود الموضحة أعلاه مع حفظ الإصدارات السابقة.</label>}
          <button type="submit" name="mode" value="apply" disabled={pending} className="rounded-lg bg-brass px-4 py-2 font-bold text-ink">اعتماد الدفعة</button>
        </>}
        {state.message && <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-red-800" : "text-sm text-emerald-800"}>{state.message}</p>}
      </form>
    </details>
  );
}
