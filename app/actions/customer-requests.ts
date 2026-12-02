"use server";

import { checkInquiryRateLimit } from "@/lib/rate-limit";
import { salesService } from "@/lib/supabase/sales-service";
import { demandProjects, partnershipTypes } from "@/lib/lead-options";

export async function createCustomerRequest(
  _previous: "idle" | "success" | "error",
  form: FormData,
): Promise<"success" | "error"> {
  const category = form.get("category");
  const name = String(form.get("name") ?? "").trim();
  const phone = String(form.get("phone") ?? "").replace(/[\s()-]/g, "");
  const email = String(form.get("email") ?? "").trim();
  const notes = String(form.get("notes") ?? "").trim();
  if (form.get("website") || name.length < 2 || name.length > 120 || !/^\+?\d{8,15}$/.test(phone) ||
      notes.length > 1000 || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return "error";

  const common = { name, phone, email: email || null, notes };
  let row;
  if (category === "interest") {
    const project = String(form.get("project") ?? "");
    if (!Object.hasOwn(demandProjects, project)) return "error";
    row = { ...common, category, project };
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
    const { error } = await salesService().from("customer_requests").insert(row);
    return error ? "error" : "success";
  } catch {
    return "error";
  }
}
