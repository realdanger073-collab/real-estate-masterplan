"use server";
import { approvedQuoteRates } from "@/lib/quote-rates";

import { companySocialUrl } from "@/lib/company-social";


import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { dohaReferenceNumber } from "@/lib/doha-draft-id";
import { residentialPlots } from "@/lib/doha-residential";
import { checkAdminLoginRateLimit } from "@/lib/rate-limit";
import { DOHA_PROJECT, isProjectKey, parcelStatuses, readApprovedShape } from "@/lib/parcel-plan";

const statuses = Object.keys(parcelStatuses) as Array<keyof typeof parcelStatuses>;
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
    if (parsed.protocol !== "https:" || !(parsed.hostname === "maps.app.goo.gl" || parsed.hostname === "google.com" || parsed.hostname.endsWith(".google.com") || parsed.hostname === "google.sa" || parsed.hostname.endsWith(".google.sa"))) {
      throw new Error("Use a valid HTTPS Google Maps link.");
    }
  }
  if (gallery_images.length > 30) throw new Error("A property can have up to 30 gallery images.");
  return { title, description, location_label, google_maps_url, cover_image_url, gallery_images };
}


async function uploadPropertyImages(supabase: Awaited<ReturnType<typeof requireAdminClient>>, plotId: string, formData: FormData, current: { cover_image_url: string | null; gallery_images: string[] }) {
  const coverValue = formData.get("cover_file");
  const coverFile = coverValue instanceof File && coverValue.size > 0 ? coverValue : null;
  const galleryFiles = formData.getAll("gallery_files").filter((value): value is File => value instanceof File && value.size > 0);
  const files = [...(coverFile ? [coverFile] : []), ...galleryFiles];
  if (galleryFiles.length + current.gallery_images.length > 30) throw new Error("A property can have up to 30 gallery images.");
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (files.some((file) => !allowedTypes.has(file.type) || file.size > 8 * 1024 * 1024)) {
    throw new Error("Images must be JPG, PNG or WebP and no larger than 8 MB each.");
  }
  for (const file of files) {
    const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const jpeg = b[0] === 255 && b[1] === 216 && b[2] === 255;
    const png = [137,80,78,71,13,10,26,10].every((v,i) => b[i] === v);
    const webp = b.length >= 12 && String.fromCharCode(...b.slice(0,4)) === "RIFF" && String.fromCharCode(...b.slice(8,12)) === "WEBP";
    if (!(file.type === "image/jpeg" ? jpeg : file.type === "image/png" ? png : webp)) throw new Error("Image content does not match its declared format.");
  }
  const uploadedPaths: string[] = [];
  const upload = async (file: File) => {
    const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const path = `properties/${plotId}/${randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("project-media").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
    if (error) throw new Error("Could not upload property image. Check the project-media storage bucket and admin permissions.");
    uploadedPaths.push(path);
    return supabase.storage.from("project-media").getPublicUrl(path).data.publicUrl;
  };
  try {
    const uploadedCover = coverFile ? await upload(coverFile) : current.cover_image_url;
    const uploadedGallery: string[] = [];
    for (const file of galleryFiles) {
      uploadedGallery.push(await upload(file));
    }
    return { cover_image_url: uploadedCover, gallery_images: [...current.gallery_images, ...uploadedGallery] };
  } catch (error) {
    if (uploadedPaths.length) await supabase.storage.from("project-media").remove(uploadedPaths);
    throw error;
  }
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

  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 1024) redirect("/admin/login?error=missing-fields");

  let loginRateLimited = false;
  try {
    const rateLimit = await checkAdminLoginRateLimit();
    loginRateLimited = !rateLimit.allowed;
    if (!rateLimit.configured && process.env.NODE_ENV === "production") {
      loginRateLimited = true;
      console.warn("Admin login blocked: rate limiter is not configured.");
    }
  } catch {
    // Do not allow an unavailable configured limiter to silently disable login protection.
    redirect("/admin/login?error=temporarily-unavailable");
  }
  if (loginRateLimited) redirect("/admin/login?error=rate-limited");

  const supabase = await createClient().catch(() => null);
  if (!supabase) {
    console.warn("Admin login failed", { code: "client-configuration" });
    redirect("/admin/login?error=configuration");
  }
  const result = await supabase.auth.signInWithPassword({ email, password }).catch(() => null);
  if (!result || (result.error && (result.error.status ?? 0) >= 500)) {
    redirect("/admin/login?error=connection");
  }
  if (result.error?.code === "email_not_confirmed") redirect("/admin/login?error=email-not-confirmed");
  if (result.error?.status === 429) redirect("/admin/login?error=rate-limited");
  if (result.error || !result.data.user) {
    console.warn("Admin login rejected", { status: result.error?.status ?? 0 });
    redirect("/admin/login?error=invalid-credentials");
  }

  const profile = await supabase.from("profiles").select("role").eq("id", result.data.user.id).maybeSingle();
  if (!profile.error && profile.data?.role !== "admin") {
    const member = await supabase.from("sales_members").select("active").eq("user_id", result.data.user.id).maybeSingle();
    if (!member.error && member.data?.active) redirect("/admin?section=inquiries");
  }
  if (profile.error || profile.data?.role !== "admin") {
    await supabase.auth.signOut({ scope: "local" });
    redirect(profile.error ? "/admin/login?error=database" : "/admin/login?error=not-authorized");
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
  const project_key = text(formData, "project_key") || DOHA_PROJECT;
  const plot_number = text(formData, "plot_number");
  const block_number = text(formData, "block_number");
  const area_m2 = Number(text(formData, "area_m2"));
  const priceRaw = text(formData, "price");
  const status = text(formData, "status") as Status;
  const propertyContent = parsePropertyContent(formData);
  if (!isProjectKey(project_key) || !validPlotLabel(plot_number) || !validPlotLabel(block_number) || !Number.isFinite(area_m2) || area_m2 <= 0 || area_m2 > 1_000_000 || !statuses.includes(status)) {
    throw new Error("Invalid plot details.");
  }
  const price = priceRaw ? Number(priceRaw) : null;
  if (!validPrice(price)) throw new Error("Invalid price.");
  const { data: duplicate, error: duplicateError } = await supabase
    .from("plots")
    .select("id")
    .eq("project_key", project_key)
    .eq("block_number", block_number)
    .eq("plot_number", plot_number)
    .limit(1)
    .maybeSingle();
  if (duplicateError) throw new Error("Could not verify plot uniqueness.");
  if (duplicate) throw new Error("A plot with this number already exists in this block.");

  const id = randomUUID();
  const { error } = await supabase.from("plots").insert({
    id, project_key, plot_number, block_number, area_m2, price, status, ...propertyContent, is_demo: false, is_published: false,
  });
  if (error) {
    if (error.code === "23505") throw new Error("A plot with this number already exists in this block.");
    throw new Error("Could not create plot.");
  }
  const images = await uploadPropertyImages(supabase, id, formData, propertyContent);
  const { error: publishError } = await supabase.from("plots").update({
    ...images, is_published: formData.get("is_published") === "on",
  }).eq("id", id);
  if (publishError) throw new Error("The plot was saved as an unpublished draft, but its images or publication state could not be saved.");
  revalidatePath("/admin"); revalidatePath("/ar/properties"); revalidatePath("/en/properties");
}

export async function updatePlot(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id");
  const project_key = text(formData, "project_key") || DOHA_PROJECT;
  const plot_number = text(formData, "plot_number");
  const block_number = text(formData, "block_number");
  const area_m2 = Number(text(formData, "area_m2"));
  const priceRaw = text(formData, "price");
  const status = text(formData, "status") as Status;
  const propertyContent = parsePropertyContent(formData);
  if (!uuidPattern.test(id) || !isProjectKey(project_key) || !validPlotLabel(plot_number) || !validPlotLabel(block_number) || !Number.isFinite(area_m2) || area_m2 <= 0 || area_m2 > 1_000_000 || !statuses.includes(status)) {
    throw new Error("Invalid plot details.");
  }
  const price = priceRaw ? Number(priceRaw) : null;
  if (!validPrice(price)) throw new Error("Invalid price.");
  // Keep the illustrative masterplan records immutable, even if a request is forged.
  const { data: targetPlot, error: lookupError } = await supabase
    .from("plots").select("is_demo,project_key,geometry,price,is_published").eq("id", id).maybeSingle();
  if (lookupError || !targetPlot) throw new Error("Plot not found.");
  if (targetPlot.is_demo) throw new Error("Demo plots are read-only.");
  const referenceNumber = dohaReferenceNumber(id);
  if (referenceNumber !== null) {
    const reference = residentialPlots[referenceNumber - 1];
    if (project_key !== DOHA_PROJECT || plot_number !== String(reference.number) ||
        block_number !== String(reference.block) || price === null || (!targetPlot.is_published && (status !== "not_offered" || formData.get("is_published") === "on")) || (targetPlot.is_published && formData.get("is_published") !== "on")) {
      throw new Error("تظل هوية قطعة الدوحة هيلز ثابتة، وتبقى مسودة غير مطروحة حتى اعتمادها.");
    }
  }
  if (targetPlot.price != null && (price === null || price < Number(targetPlot.price))) throw new Error("Price reduction requires owner approval.");
  if (targetPlot.project_key !== project_key && targetPlot.geometry) throw new Error("Clear the plot boundaries before moving it to another project.");
  const { data: duplicate, error: duplicateError } = await supabase
    .from("plots")
    .select("id")
    .eq("project_key", project_key)
    .eq("block_number", block_number)
    .eq("plot_number", plot_number)
    .neq("id", id)
    .limit(1)
    .maybeSingle();
  if (duplicateError) throw new Error("Could not verify plot uniqueness.");
  if (duplicate) throw new Error("A plot with this number already exists in this block.");

  const images = await uploadPropertyImages(supabase, id, formData, propertyContent);
  const { data: updated, error } = await supabase.from("plots").update({
    project_key, plot_number, block_number, area_m2, price, status, ...propertyContent, ...images,
    is_published: formData.get("is_published") === "on",
  }).eq("id", id).eq("is_demo", false).select("id").maybeSingle();
  if (error) {
    if (error.code === "23505") throw new Error("A plot with this number already exists in this block.");
    throw new Error("Could not update plot.");
  }
  if (!updated) throw new Error("Plot not found or protected as demo data.");
  revalidatePath("/admin"); revalidatePath("/ar/properties"); revalidatePath("/en/properties");
  if (referenceNumber !== null) {
    revalidatePath("/ar/projects/doha-hills");
    revalidatePath("/en/projects/doha-hills");
    revalidatePath("/doha");
    revalidatePath("/ar/masterplan");
    revalidatePath("/en/masterplan");
    revalidatePath("/ar/properties/" + id);
    revalidatePath("/en/properties/" + id);
    revalidatePath("/ar/properties/" + id + "/sheet");
    revalidatePath("/en/properties/" + id + "/sheet");
  }
}

export async function deletePlot(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id");
  if (!uuidPattern.test(id)) throw new Error("Invalid plot id.");
  if (dohaReferenceNumber(id) !== null) throw new Error("لا يمكن حذف قطعة من سجل الدوحة هيلز المرجعي.");
  // Capture media references before deleting the row so its owned storage objects can be cleaned up.
  const { data: target, error: lookupError } = await supabase
    .from("plots").select("is_demo,cover_image_url,gallery_images").eq("id", id).maybeSingle();
  if (lookupError || !target) throw new Error("Plot not found.");
  if (target.is_demo) throw new Error("Demo plots are read-only.");

  const { data: deleted, error } = await supabase.from("plots").delete()
    .eq("id", id).eq("is_demo", false).select("id").maybeSingle();
  if (error) throw new Error("Could not delete plot.");
  if (!deleted) throw new Error("Plot not found or protected as demo data.");

  const ownedPaths = [target.cover_image_url, ...((target.gallery_images ?? []) as string[])]
    .filter((url): url is string => typeof url === "string")
    .flatMap((url) => {
      const match = url.match(/\/storage\/v1\/object\/public\/project-media\/(.+)$/);
      if (!match) return [];
      try {
        const path = decodeURIComponent(match[1]);
        return path.startsWith(`properties/${id}/`) ? [path] : [];
      } catch {
        console.warn("Skipped malformed property image URL during storage cleanup.");
        return [];
      }
    });
  if (ownedPaths.length) {
    const { error: storageError } = await supabase.storage.from("project-media").remove([...new Set(ownedPaths)]);
    if (storageError) console.warn("Property deleted, but some media objects could not be cleaned up.", storageError.message);
  }
  revalidatePath("/admin"); revalidatePath("/ar/properties"); revalidatePath("/en/properties");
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

function validateContentText(value: string, min: number, max: number) {
  return value.length >= min && value.length <= max && !invalidLabelCharacters.test(value);
}

export async function createService(formData: FormData) {
  const supabase = await requireAdminClient();
  const title = text(formData, "title");
  const description = text(formData, "description");
  const sort_order = Number(text(formData, "sort_order") || "0");
  if (!validateContentText(title, 3, 160) || !validateContentText(description, 10, 4000) || !Number.isSafeInteger(sort_order) || sort_order < 0 || sort_order > 100000) {
    throw new Error("Invalid service content.");
  }
  const { error } = await supabase.from("services").insert({ title, description, sort_order, is_published: formData.get("is_published") === "on" });
  if (error) throw new Error("Could not create service.");
  revalidatePath("/admin"); revalidatePath("/ar/services"); revalidatePath("/en/services");
}

export async function updateService(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id"), title = text(formData, "title"), description = text(formData, "description");
  const sort_order = Number(text(formData, "sort_order") || "0");
  if (!uuidPattern.test(id) || !validateContentText(title, 3, 160) || !validateContentText(description, 10, 4000) || !Number.isSafeInteger(sort_order) || sort_order < 0 || sort_order > 100000) throw new Error("Invalid service content.");
  const { data, error } = await supabase.from("services").update({ title, description, sort_order, is_published: formData.get("is_published") === "on" }).eq("id", id).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not update service.");
  revalidatePath("/admin"); revalidatePath("/ar/services"); revalidatePath("/en/services");
}

export async function deleteService(formData: FormData) {
  const supabase = await requireAdminClient(); const id = text(formData, "id");
  if (!uuidPattern.test(id)) throw new Error("Invalid service id.");
  const { data, error } = await supabase.from("services").delete().eq("id", id).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not delete service.");
  revalidatePath("/admin"); revalidatePath("/ar/services"); revalidatePath("/en/services");
}

export async function createOffer(formData: FormData) {
  const supabase = await requireAdminClient();
  const title = text(formData, "title"), description = text(formData, "description");
  const image_url = text(formData, "image_url") || null, starts_at = text(formData, "starts_at") || null, ends_at = text(formData, "ends_at") || null;
  if (!validateContentText(title, 3, 160) || !validateContentText(description, 10, 4000)) throw new Error("Invalid offer content.");
  if (image_url && !/^https:\/\//i.test(image_url)) throw new Error("Offer image must use HTTPS.");
  if (starts_at && !/^\d{4}-\d{2}-\d{2}$/.test(starts_at) || ends_at && !/^\d{4}-\d{2}-\d{2}$/.test(ends_at) || starts_at && ends_at && ends_at < starts_at) throw new Error("Invalid offer dates.");
  const { error } = await supabase.from("offers").insert({ title, description, image_url, starts_at, ends_at, is_published: formData.get("is_published") === "on" });
  if (error) throw new Error("Could not create offer.");
  revalidatePath("/admin"); revalidatePath("/ar/offers"); revalidatePath("/en/offers");
}

export async function updateOffer(formData: FormData) {
  const supabase = await requireAdminClient(); const id = text(formData, "id");
  const title = text(formData, "title"), description = text(formData, "description");
  const image_url = text(formData, "image_url") || null, starts_at = text(formData, "starts_at") || null, ends_at = text(formData, "ends_at") || null;
  if (!uuidPattern.test(id) || !validateContentText(title, 3, 160) || !validateContentText(description, 10, 4000)) throw new Error("Invalid offer content.");
  if (image_url && !/^https:\/\//i.test(image_url)) throw new Error("Offer image must use HTTPS.");
  if (starts_at && !/^\d{4}-\d{2}-\d{2}$/.test(starts_at) || ends_at && !/^\d{4}-\d{2}-\d{2}$/.test(ends_at) || starts_at && ends_at && ends_at < starts_at) throw new Error("Invalid offer dates.");
  const { data, error } = await supabase.from("offers").update({ title, description, image_url, starts_at, ends_at, is_published: formData.get("is_published") === "on" }).eq("id", id).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not update offer.");
  revalidatePath("/admin"); revalidatePath("/ar/offers"); revalidatePath("/en/offers");
}

export async function deleteOffer(formData: FormData) {
  const supabase = await requireAdminClient(); const id = text(formData, "id");
  if (!uuidPattern.test(id)) throw new Error("Invalid offer id.");
  const { data, error } = await supabase.from("offers").delete().eq("id", id).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not delete offer.");
  revalidatePath("/admin"); revalidatePath("/ar/offers"); revalidatePath("/en/offers");
}

export async function updateSiteProfile(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const profile = {
    brokerage_rate: String(approvedQuoteRates.brokerage),
    brokerage_vat_rate: String(approvedQuoteRates.vat),
    transfer_tax_rate: String(approvedQuoteRates.transfer),
    company_name_ar: text(formData, "company_name_ar").slice(0, 160),
    company_name_en: text(formData, "company_name_en").slice(0, 160),
    about_ar: text(formData, "about_ar").slice(0, 2000),
    about_en: text(formData, "about_en").slice(0, 2000),
    phone: text(formData, "phone").slice(0, 40),
    email: text(formData, "email").slice(0, 254),
    whatsapp: text(formData, "whatsapp").slice(0, 40),
    address_ar: text(formData, "address_ar").slice(0, 240),
    address_en: text(formData, "address_en").slice(0, 240),
    instagram: text(formData, "instagram").slice(0, 500),
    x: text(formData, "x").slice(0, 500),
    opening_location_url: text(formData, "opening_location_url").slice(0, 500),
    snapchat: text(formData, "snapchat").slice(0, 500),
    tiktok: text(formData, "tiktok").slice(0, 500),
    linkedin: text(formData, "linkedin").slice(0, 500),
  };
  for (const rate of [profile.brokerage_rate, profile.brokerage_vat_rate, profile.transfer_tax_rate]) {
    if (rate && (!/^\d{1,3}(\.\d{1,2})?$/.test(rate) || Number(rate) > 100)) throw new Error("Invalid transaction rate.");
  }
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) throw new Error("Invalid contact email.");
  if (profile.phone && !/^[0-9+().\-\s]{5,40}$/.test(profile.phone)) throw new Error("Invalid contact phone.");
  if (profile.whatsapp && !/^[0-9+]{8,20}$/.test(profile.whatsapp.replace(/[\s().-]/g, ""))) throw new Error("Invalid WhatsApp number.");
  for (const network of ["snapchat", "tiktok"] as const) {
    if (profile[network] && !companySocialUrl(network, profile[network])) throw new Error("Use a direct public profile URL.");
  }
  for (const key of ["instagram", "x", "snapchat", "tiktok", "linkedin", "opening_location_url"] as const) {
    const value = profile[key];
    if (value) {
      let url: URL;
      try { url = new URL(value); } catch { throw new Error("Public contact URLs must be valid HTTPS URLs."); }
      if (url.protocol !== "https:" || url.username || url.password) throw new Error("Public contact URLs must use HTTPS.");
    }
  }
  const { error } = await supabase.from("project_content").upsert({
    key: "site_profile",
    value: profile,
    updated_by: user.id,
  });
  if (error) throw new Error("Could not save website profile.");
  revalidatePath("/admin");
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/ar/project");
  revalidatePath("/en/project");
  revalidatePath("/ar/projects/doha-hills");
  revalidatePath("/en/projects/doha-hills");
  revalidatePath("/doha/opening");
  revalidatePath("/admin/invitations/opening");
}

export async function removePropertyImage(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "plot_id");
  const imageUrl = text(formData, "image_url");
  if (!uuidPattern.test(id) || !imageUrl || imageUrl.length > 2048) throw new Error("Invalid property image.");
  const { data: plot, error: lookupError } = await supabase.from("plots").select("is_demo,cover_image_url,gallery_images").eq("id", id).maybeSingle();
  if (lookupError || !plot || plot.is_demo) throw new Error("Property not found or protected.");
  const gallery = (plot.gallery_images ?? []) as string[];
  const isCover = plot.cover_image_url === imageUrl;
  if (!isCover && !gallery.includes(imageUrl)) throw new Error("Image does not belong to this property.");
  const storageMatch = imageUrl.match(/\/storage\/v1\/object\/public\/project-media\/(.+)$/);
  let storagePath: string | null = null;
  if (storageMatch) {
    try {
      storagePath = decodeURIComponent(storageMatch[1]);
    } catch {
      throw new Error("Property image URL is malformed.");
    }
    if (!storagePath.startsWith(`properties/${id}/`)) throw new Error("Image storage path is not valid for this property.");
  }
  // Remove the database reference first. If storage deletion fails, the object is
  // merely orphaned; the public page will not retain a broken image URL.
  const { data: updated, error } = await supabase.from("plots").update({
    cover_image_url: isCover ? null : plot.cover_image_url,
    gallery_images: gallery.filter((url) => url !== imageUrl),
  }).eq("id", id).eq("is_demo", false).select("id").maybeSingle();
  if (error || !updated) throw new Error("Could not remove property image reference.");
  if (storagePath) {
    const { error: storageError } = await supabase.storage.from("project-media").remove([storagePath]);
    if (storageError) console.warn("Image reference removed, but the storage object could not be deleted.", storageError.message);
  }
  revalidatePath("/admin"); revalidatePath("/ar/properties"); revalidatePath("/en/properties");
}

export async function updatePlotMedia(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id");
  if (!uuidPattern.test(id)) throw new Error("Invalid property id.");
  const { data: plot, error: lookupError } = await supabase.from("plots")
    .select("is_demo,updated_at").eq("id", id).maybeSingle();
  if (lookupError || !plot || plot.is_demo || plot.updated_at !== text(formData, "updated_at")) {
    throw new Error("Property not found or changed.");
  }
  const { cover_image_url, gallery_images } = parsePropertyContent(formData);
  const images = await uploadPropertyImages(supabase, id, formData, { cover_image_url, gallery_images });
  const { data, error } = await supabase.from("plots").update(images)
    .eq("id", id).eq("is_demo", false).eq("updated_at", plot.updated_at).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not save property images.");
  revalidatePath("/admin"); revalidatePath("/ar/properties"); revalidatePath("/en/properties");
}

export async function updatePlotGeometry(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = text(formData, "id");
  const version = Number(text(formData, "geometry_version"));
  const raw = text(formData, "geometry");
  if (!uuidPattern.test(id) || !Number.isSafeInteger(version) || version < 1 || raw.length > 100_000) {
    throw new Error("Invalid geometry revision.");
  }
  const geometry: unknown = raw ? JSON.parse(raw) : null;
  if (geometry !== null && (typeof geometry !== "object" || Array.isArray(geometry))) {
    throw new Error("Geometry must be a JSON object.");
  }
  if (readApprovedShape(geometry).geometry) throw new Error("Use the validated GeoJSON import to approve boundaries.");
  const { data: prior } = await supabase.from("plots").select("geometry").eq("id", id).eq("is_demo", false).maybeSingle();
  if (!prior || (prior.geometry && formData.get("confirm_geometry_replace") !== "on")) throw new Error("Confirm replacing existing geometry.");
  const { data, error } = await supabase.from("plots").update({ geometry })
    .eq("id", id).eq("is_demo", false).eq("geometry_version", version).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not save geometry or the revision changed.");
  revalidatePath("/admin");
}
