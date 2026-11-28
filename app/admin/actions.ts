"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { checkAdminLoginRateLimit } from "@/lib/rate-limit";

const statuses = ["available", "reserved", "sold"] as const;
type Status = (typeof statuses)[number];

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const invalidLabelCharacters = /[\u0000-\u001F\u007F]/;

function validPlotLabel(value: string) {
  return value.length > 0 && value.length <= 40 && !invalidLabelCharacters.test(value);
}

function validPrice(value: number | null) {
  return value === null || (Number.isFinite(value) && value >= 0 && value <= 999_999_999_999.99);
}

function parsePropertyContent(formData: FormData) {
  const title = text(formData, "title") || null;
  const description = text(formData, "description") || null;
  const location_label = text(formData, "location_label") || null;
  const google_maps_url = text(formData, "google_maps_url") || null;
  const cover_image_url = text(formData, "cover_image_url") || null;
  const gallery_images = text(formData, "gallery_images")
    .split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
  if (title && (title.length < 3 || title.length > 160)) throw new Error("Property title must be 3–160 characters.");
  if (description && description.length > 8000) throw new Error("Property description is too long.");
  if (location_label && location_label.length > 240) throw new Error("Property location is too long.");
  const validHttpsUrl = (value: string | null) => {
    if (!value) return true;
    try { return new URL(value).protocol === "https:"; } catch { return false; }
  };
  if (!validHttpsUrl(cover_image_url) || gallery_images.some((url) => !validHttpsUrl(url))) {
    throw new Error("Property image URLs must use HTTPS.");
  }
  if (google_maps_url) {
    let parsed: URL;
    try { parsed = new URL(google_maps_url); } catch { throw new Error("Invalid Google Maps URL."); }
    if (parsed.protocol !== "https:" || !(parsed.hostname === "maps.app.goo.gl" || parsed.hostname.endsWith("google.com") || parsed.hostname.endsWith("google.sa"))) {
      throw new Error("Use a valid HTTPS Google Maps link.");
    }
  }
  if (gallery_images.length > 30) throw new Error("A property can have up to 30 gallery images.");
  return { title, description, location_label, google_maps_url, cover_image_url, gallery_images };
}

async function requireAdminClient() {
  const { supabase } = await requireAdmin();
  return supabase;
}

export async function signIn(formData: FormData) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect("/admin/login?error=configuration");
  }

  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/admin/login?error=missing-fields");

  let loginRateLimited = false;
  try {
    const rateLimit = await checkAdminLoginRateLimit();
    loginRateLimited = !rateLimit.allowed;
    if (!rateLimit.configured) {
      console.warn("Admin login rate limiting is inactive: Upstash Redis is not configured.");
    }
  } catch {
    // Do not allow an unavailable configured limiter to silently disable login protection.
    redirect("/admin/login?error=temporarily-unavailable");
  }
  if (loginRateLimited) redirect("/admin/login?error=rate-limited");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?error=invalid-credentials");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login?error=invalid-credentials");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    redirect("/admin/login?error=not-authorized");
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function createPlot(formData: FormData) {
  const supabase = await requireAdminClient();
  const plot_number = text(formData, "plot_number");
  const block_number = text(formData, "block_number");
  const area_m2 = Number(text(formData, "area_m2"));
  const priceRaw = text(formData, "price");
  const status = text(formData, "status") as Status;
  const propertyContent = parsePropertyContent(formData);
  if (!validPlotLabel(plot_number) || !validPlotLabel(block_number) || !Number.isFinite(area_m2) || area_m2 <= 0 || area_m2 > 1_000_000 || !statuses.includes(status)) {
    throw new Error("Invalid plot details.");
  }
  const price = priceRaw ? Number(priceRaw) : null;
  if (!validPrice(price)) throw new Error("Invalid price.");
  const { data: duplicate, error: duplicateError } = await supabase
    .from("plots")
    .select("id")
    .eq("block_number", block_number)
    .eq("plot_number", plot_number)
    .limit(1)
    .maybeSingle();
  if (duplicateError) throw new Error("Could not verify plot uniqueness.");
  if (duplicate) throw new Error("A plot with this number already exists in this block.");

  const { error } = await supabase.from("plots").insert({
    plot_number, block_number, area_m2, price, status, ...propertyContent, is_demo: false,
    is_published: formData.get("is_published") === "on",
  });
  if (error) {
    if (error.code === "23505") throw new Error("A plot with this number already exists in this block.");
    throw new Error("Could not create plot.");
  }
  revalidatePath("/admin");
}

export async function updatePlot(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id");
  const plot_number = text(formData, "plot_number");
  const block_number = text(formData, "block_number");
  const area_m2 = Number(text(formData, "area_m2"));
  const priceRaw = text(formData, "price");
  const status = text(formData, "status") as Status;
  const propertyContent = parsePropertyContent(formData);
  if (!uuidPattern.test(id) || !validPlotLabel(plot_number) || !validPlotLabel(block_number) || !Number.isFinite(area_m2) || area_m2 <= 0 || area_m2 > 1_000_000 || !statuses.includes(status)) {
    throw new Error("Invalid plot details.");
  }
  const price = priceRaw ? Number(priceRaw) : null;
  if (!validPrice(price)) throw new Error("Invalid price.");
  // Keep the illustrative masterplan records immutable, even if a request is forged.
  const { data: targetPlot, error: lookupError } = await supabase
    .from("plots").select("is_demo").eq("id", id).maybeSingle();
  if (lookupError || !targetPlot) throw new Error("Plot not found.");
  if (targetPlot.is_demo) throw new Error("Demo plots are read-only.");
  const { data: duplicate, error: duplicateError } = await supabase
    .from("plots")
    .select("id")
    .eq("block_number", block_number)
    .eq("plot_number", plot_number)
    .neq("id", id)
    .limit(1)
    .maybeSingle();
  if (duplicateError) throw new Error("Could not verify plot uniqueness.");
  if (duplicate) throw new Error("A plot with this number already exists in this block.");

  const { data: updated, error } = await supabase.from("plots").update({
    plot_number, block_number, area_m2, price, status, ...propertyContent,
    is_published: formData.get("is_published") === "on",
  }).eq("id", id).eq("is_demo", false).select("id").maybeSingle();
  if (error) {
    if (error.code === "23505") throw new Error("A plot with this number already exists in this block.");
    throw new Error("Could not update plot.");
  }
  if (!updated) throw new Error("Plot not found or protected as demo data.");
  revalidatePath("/admin");
}

export async function deletePlot(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id");
  if (!uuidPattern.test(id)) throw new Error("Invalid plot id.");
  // Demo records are protected from accidental deletion in the admin UI.
  const { data: deleted, error } = await supabase.from("plots").delete().eq("id", id).eq("is_demo", false).select("id").maybeSingle();
  if (error) throw new Error("Could not delete plot.");
  if (!deleted) throw new Error("Plot not found or protected as demo data.");
  revalidatePath("/admin");
}

export async function updateInquiryStatus(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!uuidPattern.test(id) || !["new", "contacted", "closed"].includes(status)) throw new Error("Invalid inquiry status.");
  const { data: updated, error } = await supabase.from("inquiries").update({ status }).eq("id", id).select("id").maybeSingle();
  if (error) throw new Error("Could not update inquiry.");
  if (!updated) throw new Error("Inquiry not found or access denied.");
  revalidatePath("/admin");
}


export async function bulkUpdateInquiryStatus(formData: FormData) {
  const supabase = await requireAdminClient();
  const ids = [...new Set(formData.getAll("inquiry_ids").map((value) => String(value).trim()))];
  const status = text(formData, "bulk_status");
  if (ids.length === 0 || ids.length > 100 || !ids.every((id) => uuidPattern.test(id)) || !["new", "contacted", "closed"].includes(status)) {
    throw new Error("Invalid bulk inquiry update.");
  }
  const { data: updated, error } = await supabase.from("inquiries").update({ status }).in("id", ids).select("id");
  if (error) throw new Error("Could not update selected inquiries.");
  if (!updated || updated.length !== ids.length) throw new Error("Some selected inquiries were not found or could not be updated.");
  revalidatePath("/admin");
}
