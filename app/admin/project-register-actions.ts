"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { DOHA_PROJECT, isProjectKey } from "@/lib/parcel-plan";
import { requireAdmin } from "@/lib/supabase/admin";

function field(form: FormData, key: string, max: number) {
  const value = form.get(key);
  const result = typeof value === "string" ? value.trim() : "";
  if (result.length > max) throw new Error("Field is too long.");
  return result;
}

export async function addTierDraft(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const tier = Number(field(form, "tier", 1));
  const rate = field(form, "rate", 12);
  if (![1, 2, 3, 4].includes(tier) || !/^\d{1,7}(?:\.\d{1,2})?$/.test(rate) || Number(rate) <= 0) throw new Error("Invalid tier rate.");
  const value = { tier, rate: Number(rate), note: field(form, "note", 400) };
  const { error } = await supabase.from("project_content").insert({
    key: "pricing-draft:" + DOHA_PROJECT + ":" + randomUUID(), value, updated_by: user.id,
  });
  if (error) throw new Error("Could not save the draft rate.");
  revalidatePath("/admin");
}

export async function saveProjectLicense(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const project = field(form, "project_key", 64);
  if (!isProjectKey(project)) throw new Error("Invalid project.");
  const { data: catalog, error: lookupError } = await supabase.from("project_content").select("key").eq("key", "project:" + project).maybeSingle();
  if (lookupError || !catalog) throw new Error("Project record not found.");
  const number = field(form, "number", 60);
  if (!number) throw new Error("License number is required.");
  const reference = field(form, "reference", 512);
  if (reference) {
    const url = new URL(reference);
    if (url.protocol !== "https:" || url.username || url.password) throw new Error("Invalid verification reference.");
  }
  const kind = field(form, "kind", 20);
  if (kind !== "advertisement" && kind !== "brokerage") throw new Error("Invalid license type.");
  const { error } = await supabase.from("project_content").insert({
    key: "project-license:" + project + ":" + randomUUID(),
    value: { kind, number, reference, note: field(form, "note", 400) }, updated_by: user.id,
  });
  if (error) throw new Error("Could not save the license record.");
  revalidatePath("/admin");
}
