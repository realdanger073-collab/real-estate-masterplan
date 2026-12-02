"use server";

import { createPublicClient } from "@/lib/supabase/server";

export async function readGuestInvitation(token: string) {
  if (typeof token !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) return null;
  try {
    const { data, error } = await createPublicClient().rpc("read_guest_invitation", { invite_token: token }).maybeSingle<{
      guest_name: string;
      message: string;
    }>();
    if (!error && data) return { name: data.guest_name, message: data.message };
  } catch {
    return null;
  }
  return null;
}
