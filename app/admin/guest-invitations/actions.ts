"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";

const path = "/admin/guest-invitations";

export async function createGuestInvitation(form: FormData) {
  const { supabase } = await requireAdmin();
  const guestName = String(form.get("guest") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const days = Number(form.get("days"));
  if (!guestName || guestName.length > 120 || !message || message.length > 1000 ||
      !Number.isInteger(days) || days < 1 || days > 90) redirect(path + "?result=invalid");

  const { data, error } = await supabase.from("guest_invitations").insert({
    guest_name: guestName,
    message,
    expires_at: new Date(Date.now() + days * 86_400_000).toISOString(),
  }).select("id").single();
  if (error || !data) redirect(path + "?result=error");
  revalidatePath(path);
  redirect(path + "?created=" + data.id);
}

export async function revokeGuestInvitation(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) redirect(path + "?result=invalid");
  const { data, error } = await supabase.from("guest_invitations")
    .update({ revoked_at: new Date().toISOString() }).eq("id", id).is("revoked_at", null)
    .select("id").maybeSingle();
  if (error || !data) redirect(path + "?result=error");
  revalidatePath(path);
  redirect(path + "?result=revoked");
}
