import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { setRecoveryProof } from "@/lib/supabase/recovery";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  let destination = "/admin/forgot-password?error=invalid-link";
  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error && data.session && "redirectType" in data && data.redirectType === "recovery") {
        await setRecoveryProof(data.session.access_token);
        destination = "/admin/reset-password";
      } else if (data.session) {
        await supabase.auth.signOut({ scope: "local" });
      }
    } catch {
      console.error("Admin password recovery exchange failed");
    }
  }
  return NextResponse.redirect(new URL(destination, getSiteUrl()), {
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
