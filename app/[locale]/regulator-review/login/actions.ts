"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {checkAdminLoginRateLimit} from "@/lib/rate-limit";
import {readinessPreview} from "@/lib/rega-readiness";
export async function reviewerLogin(form:FormData){
 const locale=form.get("locale")==="ar"?"ar":"en",base=`/${locale}/regulator-review`;
 if(!readinessPreview(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL))redirect("/");
 const limit=await checkAdminLoginRateLimit().catch(()=>null);
 if(!limit?.configured||!limit.allowed)redirect(base+"/login?error=1");
 const email=String(form.get("email")??"").trim(),password=String(form.get("password")??"");
 if(!email||email.length>254||!password||password.length>256)redirect(base+"/login?error=1");
 const supabase=await createClient();
 const {data,error}=await supabase.auth.signInWithPassword({email,password});
 if(error||!data.user)redirect(base+"/login?error=1");
 const grant=await supabase.from("rega_reviewer_access").select("user_id").eq("user_id",data.user.id).maybeSingle();
 if(grant.error||!grant.data){await supabase.auth.signOut({scope:"local"});redirect(base+"/login?error=1");}
 redirect(base+"/workspace");
}
export async function reviewerLogout(form:FormData){
 if(!readinessPreview(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL))redirect("/");
 const supabase=await createClient();await supabase.auth.signOut({scope:"local"});
 redirect(`/${form.get("locale")==="ar"?"ar":"en"}/regulator-review/login`);
}
