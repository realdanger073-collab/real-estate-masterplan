"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";
import { demandProjects } from "@/lib/lead-options";
import { clientStages, resaleStages, uuidPattern, type Customer, type Resale } from "@/lib/customer-records";

function field(form: FormData, key: string, max = 160) {
  const value = String(form.get(key) ?? "").trim();
  if (value.length > max) throw new Error("Field exceeds its length limit");
  return value;
}

function amount(form: FormData, key: string) {
  const raw = field(form, key, 30);
  if (!raw) return null;
  const number = Number(raw);
  if (!Number.isFinite(number) || number <= 0 || number > 1e12) throw new Error("Invalid amount");
  return number;
}

function contact(form: FormData) {
  const phone = field(form, "phone", 32).replace(/[\s()-]/g, "");
  const email = field(form, "email", 254);
  if (!/^\+?\d{8,15}$/.test(phone) || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error("Invalid contact details");
  return { phone, email };
}

function recordKey(form: FormData, prefix: string) {
  const id = field(form, "id", 36);
  if (id && !uuidPattern.test(id)) throw new Error("Invalid record id");
  return { id, key: prefix + (id || randomUUID()) };
}

export async function saveCustomer(form: FormData) {
  const { user, supabase } = await requireAdmin();
  const { id, key } = recordKey(form, "crm:");
  const name = field(form, "name", 120);
  const project = field(form, "project");
  const stage = field(form, "stage") as Customer["stage"];
  const followup = field(form, "followup", 10);
  if (!name || !Object.hasOwn(demandProjects, project) || !Object.hasOwn(clientStages, stage) ||
      (followup && !/^\d{4}-\d{2}-\d{2}$/.test(followup))) throw new Error("Invalid customer details");
  const note = field(form, "contactNote", 1000);
  const prior = id ? await supabase.from("project_content").select("value,updated_at").eq("key", key).single() : null;
  if (prior && (prior.error || !prior.data || prior.data.updated_at !== form.get("version"))) redirect("/admin/clients?result=stale");
  const assignedTo = form.has("assignedTo") ? field(form, "assignedTo", 36) : prior?.data?.value.assignedTo ?? "";
  if (assignedTo && assignedTo !== prior?.data?.value.assignedTo) {
    if (!uuidPattern.test(assignedTo)) throw new Error("Invalid sales assignee");
    const { data, error } = await supabase.from("sales_members").select("user_id").eq("user_id", assignedTo).eq("active", true).maybeSingle();
    if (error || !data) throw new Error("Invalid sales assignee");
  }
  const contacts: Customer["contacts"] = prior?.data?.value.contacts ?? [];
  if (note && contacts.length >= 250) throw new Error("Contact history limit reached");
  const value: Customer = {
    name, project, stage, followup, ...contact(form), budget: amount(form, "budget"), area: amount(form, "area"),
    propertyType: field(form, "propertyType"), requirements: field(form, "requirements", 1200),
    plots: field(form, "plots", 500), assignedTo, notes: field(form, "notes", 1200),
    vip: form.get("vip") === "on", contacts: note ? [...contacts, { note, date: new Date().toISOString() }] : contacts,
  };
  const write = { value, updated_by: user.id };
  const query = prior?.data ? supabase.from("project_content").update(write).eq("key", key).eq("updated_at", prior.data.updated_at) :
    supabase.from("project_content").insert({ ...write, key });
  const saved = await query.select("key").maybeSingle();
  if (saved.error || !saved.data) redirect("/admin/clients?result=stale");
  revalidatePath("/admin/clients");
  redirect("/admin/clients?result=saved");
}

export async function saveResale(form: FormData) {
  const { user, supabase } = await requireAdmin();
  const { id, key } = recordKey(form, "resale:");
  const owner = field(form, "owner", 120);
  const plotId = field(form, "plotId", 36);
  const stage = field(form, "stage") as Resale["stage"];
  if (!owner || !uuidPattern.test(plotId) || !Object.hasOwn(resaleStages, stage)) throw new Error("Invalid resale details");
  const { data: plot, error } = await supabase.from("plots").select("id,project_key,plot_number,block_number")
    .eq("id", plotId).eq("is_demo", false).eq("status", "sold").maybeSingle();
  if (error || !plot) redirect("/admin/resale?result=plot");
  const value: Resale = {
    owner, ...contact(form), plotId, project: plot.project_key, plot: plot.plot_number, block: plot.block_number,
    stage, notes: field(form, "notes", 1200), previousPurchase: field(form, "previousPurchase", 1000),
    askingPrice: amount(form, "askingPrice"),
  };
  const write = { value, updated_by: user.id };
  const version = field(form, "version");
  const query = id ? supabase.from("project_content").update(write).eq("key", key).eq("updated_at", version) :
    supabase.from("project_content").insert({ ...write, key });
  const saved = await query.select("key").maybeSingle();
  if (saved.error || !saved.data) redirect("/admin/resale?result=stale");
  revalidatePath("/admin/resale");
  redirect("/admin/resale?result=saved");
}
