"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";
import { checkParcelOverlaps, parsePlanImport } from "@/lib/plan-import";
import { readApprovedShape } from "@/lib/parcel-plan";

export type PlanImportState = {
  status: "idle" | "preview" | "applied" | "error";
  message?: string;
  digest?: string;
  matches?: Array<{ block: string; number: string; replaces: boolean }>;
};

export async function planImportAction(_previous: PlanImportState, data: FormData): Promise<PlanImportState> {
  const { supabase } = await requireAdmin();
  const project = String(data.get("project") ?? "").trim();
  const raw = String(data.get("geojson") ?? "");
  try {
    const features = parsePlanImport(raw, project);
    const records: Array<{ id: string; block_number: string; plot_number: string; geometry_version: number; geometry: unknown }> = [];
    for (let offset = 0; ; offset += 250) {
      const { data: rows, error } = await supabase.from("plots").select("id,block_number,plot_number,geometry_version,geometry")
        .eq("project_key", project).eq("is_demo", false).order("id").range(offset, offset + 249);
      if (error) return { status: "error", message: "تعذر قراءة سجلات المشروع. تحقق من تطبيق ترحيل المخططات." };
      records.push(...rows);
      if (rows.length < 250) break;
    }
    const identity = (block: string, number: string) => JSON.stringify([block, number]);
    const byName = new Map(records.map(row => [identity(row.block_number, row.plot_number), row]));
    const selected = new Set<string>();
    const matches: NonNullable<PlanImportState["matches"]> = [];
    const rows = features.map(({ block, number, feature }) => {
      const row = byName.get(identity(block, number));
      if (!row) throw new Error(`لا يوجد سجل عقاري فعلي مطابق للقطعة ${block} / ${number} في المشروع.`);
      selected.add(row.id);
      matches.push({ block, number, replaces: row.geometry != null });
      return { id: row.id, geometry: feature };
    });
    checkParcelOverlaps([
      ...rows.map((row, index) => ({ label: `${matches[index].block}/${matches[index].number}`, geometry: row.geometry.geometry })),
      ...records.filter(row => !selected.has(row.id)).flatMap(row => {
        const { geometry } = readApprovedShape(row.geometry);
        return geometry ? [{ label: `${row.block_number}/${row.plot_number}`, geometry }] : [];
      }),
    ]);
    const snapshot = Object.fromEntries(records.map(row => [row.id, {
      version: row.geometry_version, block: row.block_number, number: row.plot_number,
    }]));
    const digest = createHash("sha256").update(JSON.stringify([project, rows, snapshot])).digest("hex");
    if (data.get("mode") !== "apply") return { status: "preview", matches, digest };
    if (data.get("validated_digest") !== digest || data.get("survey_confirmation") !== "on") {
      return { status: "error", message: "أعد المعاينة وأكّد أن النظام والإحداثيات اعتُمدا مساحيًا قبل الحفظ." };
    }
    if (matches.some(match => match.replaces) && data.get("replace_confirmation") !== "on") {
      return { status: "error", message: "أعد المعاينة وأكّد استبدال الحدود المسجلة." };
    }
    const { error } = await supabase.rpc("apply_approved_plan", { p_project: project, p_snapshot: snapshot, p_rows: rows });
    if (error) return { status: "error", message: "لم تُحفظ الدفعة. قد تكون السجلات تغيرت بعد المعاينة، أو أن الترحيل غير مطبّق." };
    for (const path of ["/admin", "/[locale]/masterplan", "/[locale]/project", "/[locale]/properties/[id]"]) {
      revalidatePath(path, path.includes("[") ? "page" : undefined);
    }
    return { status: "applied", message: `تم حفظ حدود ${rows.length} قطعة مع سجل الإصدارات.` };
  } catch (error) {
    const message = error instanceof Error && /[\u0600-\u06FF]/.test(error.message)
      ? error.message : "تعذر التحقق من الملف. راجع صيغة الحدود ثم أعد المعاينة.";
    return { status: "error", message };
  }
}
