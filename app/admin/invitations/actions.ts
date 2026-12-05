"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSiteUrl } from "@/lib/site-url";
import { requireAdmin } from "@/lib/supabase/admin";
import { salesService } from "@/lib/supabase/sales-service";

export async function inviteSalesUser(form: FormData) {
  const { user } = await requireAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !name || name.length > 120) {
    redirect("/admin/invitations?result=invalid");
  }

  let result = "failed";
  try {
    const service = salesService();
    const existing = await service.from("sales_members").select("user_id").eq("email", email).maybeSingle();
    if (!existing.error && !existing.data) {
      const { data, error } = await service.auth.admin.inviteUserByEmail(email, {
        data: { name },
        redirectTo: new URL("/admin/invitations/accept", getSiteUrl()).href,
      });
      if (!error && data.user) {
        const saved = await service.from("sales_members").insert({
          user_id: data.user.id, name, email, active: false, created_by: user.id,
        });
        if (!saved.error) result = "sent";
        else result = "membership";
      }
    } else if (existing.data) {
      result = "duplicate";
    }
  } catch {
    console.warn("Sales invitation service unavailable");
  }

  revalidatePath("/admin/invitations");
  redirect(`/admin/invitations?result=${result}`);
}

export async function setSalesUserActive(form: FormData) {
  const { user } = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const active = form.get("active");
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) || (active !== "true" && active !== "false")) {
    redirect("/admin/invitations?result=invalid");
  }

  let result = "failed";
  try {
    const { data, error } = await salesService().from("sales_members")
      .update({ active: active === "true", last_changed_by: user.id }).eq("user_id", id).select("user_id").maybeSingle();
    if (!error && data) result = "updated";
  } catch {
    console.warn("Sales membership service unavailable");
  }

  revalidatePath("/admin/invitations");
  redirect(`/admin/invitations?result=${result}`);
}
