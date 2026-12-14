import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "./server";
import { requireAdminIdentity } from "./admin";

export const recoveryCallbackPath = "/admin/auth/recovery";
const proofCookie = "awaed-admin-recovery";
const proofLifetime = 600;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/admin",
};

function signRecoveryProof(accessToken: string, expiresAt: string) {
  const key = process.env.AWAED_RECOVERY_SIGNING_KEY;
  if (!key || key.length < 32) throw new Error("Password recovery signing key is unavailable");
  return createHmac("sha256", key).update(`${expiresAt}:${accessToken}`).digest();
}

export async function setRecoveryProof(accessToken: string) {
  const expiresAt = String(Math.floor(Date.now() / 1000) + proofLifetime);
  const signature = signRecoveryProof(accessToken, expiresAt).toString("hex");
  (await cookies()).set(proofCookie, `${expiresAt}.${signature}`, { ...cookieOptions, maxAge: proofLifetime });
}

export async function clearRecoveryProof() {
  (await cookies()).set(proofCookie, "", { ...cookieOptions, maxAge: 0 });
}

export async function hasValidRecoveryProof(client?: Awaited<ReturnType<typeof createClient>>) {
  const proof = (await cookies()).get(proofCookie)?.value?.match(/^(\d{10})\.([0-9a-f]{64})$/);
  if (!proof || Number(proof[1]) <= Date.now() / 1000) return false;

  const supabase = client ?? await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return Boolean(session && timingSafeEqual(signRecoveryProof(session.access_token, proof[1]), Buffer.from(proof[2], "hex")));
}

export async function requireRecoveryIdentity() {
  // Reject missing or invalid recovery proof before initializing the Auth client.
  if (!await hasValidRecoveryProof()) redirect("/admin/forgot-password?error=invalid-link");
  const supabase = await createClient();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user) redirect("/admin/forgot-password?error=invalid-link");
  const profile=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(profile.error) redirect("/admin/forgot-password?error=invalid-link");
  if(profile.data?.role==="admin") return requireAdminIdentity();
  // Password recovery is independent of membership activation.
  const member=await supabase.from("sales_members").select("user_id").eq("user_id",user.id).maybeSingle();
  if(member.error||!member.data) redirect("/admin/login?error=not-authorized");
  return {supabase,user};
}
