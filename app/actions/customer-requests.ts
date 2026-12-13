"use server";

import { checkInquiryRateLimit } from "@/lib/rate-limit";
import { revalidatePath } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { uuidPattern } from "@/lib/customer-records";
import { salesService } from "@/lib/supabase/sales-service";
import { marketingLeadFields,markCampaignContact,isCampaignFixture } from "@/lib/marketing-server";
import { leadTouchFields,leadTouchEnabled } from "@/lib/lead-touch-server";
import { demandProjects, partnershipTypes } from "@/lib/lead-options";

export async function createCustomerRequest(
  _previous: "idle" | "success" | "success_whatsapp" | "error",
  form: FormData,
): Promise<"success" | "success_whatsapp" | "error"> {
  const id = String(form.get("submission_id") ?? "");
  if (!uuidPattern.test(id)) return "error";
  const category = form.get("category");
  const name = String(form.get("name") ?? "").trim();
  const phone = String(form.get("phone") ?? "").replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) - (digit.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660))).replace(/[\s()-]/g, "");
  const email = String(form.get("email") ?? "").trim();
  const notes = String(form.get("notes") ?? "").trim();
  if (form.get("website") || name.length < 2 || name.length > 120 || !/^\+?\d{8,15}$/.test(phone) ||
      notes.length > 1000 || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return "error";

  const common = { id, name, phone, email: email.toLowerCase() || null, notes };
  const plotId = String(form.get("plot_id") ?? "");
  let row;
  if (category === "interest") {
    const project = String(form.get("project") ?? "");
    if (!Object.hasOwn(demandProjects, project)) return "error";
    if (plotId && !uuidPattern.test(plotId)) return "error";
    row = { ...common, category, project, plot_id: plotId || null };
  } else if (category === "partnership") {
    const land_location = String(form.get("location") ?? "").trim();
    const land_area = Number(form.get("area"));
    const partnership_type = String(form.get("type") ?? "");
    if (land_location.length < 2 || land_location.length > 240 || !Number.isFinite(land_area) ||
        land_area <= 0 || land_area > 1e9 || !Object.hasOwn(partnershipTypes, partnership_type)) return "error";
    row = { ...common, category, land_location, land_area, partnership_type };
  } else {
    return "error";
  }

  try {
    const limit = await checkInquiryRateLimit();
    if (!limit.allowed) return "error";
    if (plotId) {
      if (!("project" in row) || !row.project) return "error";
      const { data, error } = await createPublicClient().from("plots").select("id")
        .eq("id", plotId).eq("project_key", row.project).eq("is_published", true).eq("is_demo", false).maybeSingle();
      if (error || !data) return "error";
    }
    const { error } = await salesService().from("customer_requests").insert({...row,...await marketingLeadFields(form),...(category==="interest"?leadTouchFields(form):{}),...(category==="interest"&&leadTouchEnabled()&&isCampaignFixture()?{submission_kind:"test"}:{})});
    if (error && !(error.code === "23505" && error.message.includes("customer_requests_pkey"))) return "error";
    if (form.get("channel") === "whatsapp") await markCampaignContact("whatsapp").catch(()=>{});
    revalidatePath("/admin");
    revalidatePath("/admin/clients");
    revalidatePath(category === "interest" ? "/admin/purchase-interest" : "/admin/partnerships");
    return form.get("channel") === "whatsapp" ? "success_whatsapp" : "success";
  } catch {
    return "error";
  }
}
