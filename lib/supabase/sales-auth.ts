import "server-only";
import { requireAdminMfa } from "./admin";
import {createClient} from "./server";
import {redirect} from "next/navigation";
export async function requireSales(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/admin/login");
 const {data:profile,error:profileError}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(profileError)redirect("/admin/login?error=database");
 if (profile?.role === "admin") {
   await requireAdminMfa(supabase, user.id);
   return { supabase, user, isAdmin: true };
 }
 const {data:member,error:memberError}=await supabase.from("sales_members").select("active").eq("user_id",user.id).maybeSingle();
 if(memberError||!member?.active)redirect("/admin/login?error=not-authorized");
 return {supabase,user,isAdmin:false};
}
