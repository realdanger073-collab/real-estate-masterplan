import "server-only";
import { isAuthSessionMissingError, type User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "./server";

export const adminTotpFactorName = "Awaed admin";

export async function requireAdminIdentity() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect("/admin/login?error=configuration");
  }

  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch {
    redirect("/admin/login?error=connection");
  }

  let user: User | null = null;
  let authFailed = false;
  try {
    const result = await supabase.auth.getUser();
    user = result.data.user;
    authFailed = Boolean(result.error && !isAuthSessionMissingError(result.error));
  } catch {
    authFailed = true;
  }

  if (authFailed) redirect("/admin/login?error=connection");
  if (!user) redirect("/admin/login");

  let role: string | null = null;
  let profileFailed = false;
  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    role = profile?.role ?? null;
    profileFailed = Boolean(error);
  } catch {
    profileFailed = true;
  }

  if (profileFailed) redirect("/admin/login?error=database");
  if (role !== "admin") redirect("/admin/login?error=not-authorized");

  return { supabase, user };
}

export async function hasAdminAal2(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const result = await supabase.auth.getClaims().catch(() => null);
  return result?.data?.claims.sub === userId && result.data.claims.aal === "aal2";
}

export async function requireAdminMfa(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  if (process.env.AWAED_REQUIRE_ADMIN_MFA === "1" && !await hasAdminAal2(supabase, userId)) {
    redirect("/admin/mfa");
  }
}

export async function requireAdmin() {
  const identity = await requireAdminIdentity();
  await requireAdminMfa(identity.supabase, identity.user.id);
  return identity;
}
