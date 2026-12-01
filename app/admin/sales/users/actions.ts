"use server";
import {requireAdmin} from "@/lib/supabase/admin";
import {salesService} from "@/lib/supabase/sales-service";
import {revalidatePath} from "next/cache";
export async function inviteSalesUser(form:FormData){
 const {user}=await requireAdmin();
 const email=String(form.get("email")??"").trim().toLowerCase();
 const name=String(form.get("name")??"").trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!name||name.length>120)throw new Error("Invalid employee details");
 const service=salesService();
 // Require the dedicated membership table before creating an auth account.
 const check=await service.from("sales_members").select("user_id").limit(1);
 if(check.error)throw new Error("Sales membership is not configured");
 const {data,error}=await service.auth.admin.inviteUserByEmail(email,{data:{name}});
 if(error||!data.user)throw new Error("Could not invite employee");
 const saved=await service.from("sales_members").insert({user_id:data.user.id,name,email,active:false,created_by:user.id});
 if(saved.error)throw new Error("Invitation sent but membership not created; contact administrator");
 revalidatePath("/admin/sales/users");
}
export async function setSalesUserActive(form:FormData){
 await requireAdmin();
 const id=String(form.get("id")??"");
 if(!/^[0-9a-f-]{36}$/i.test(id))throw new Error("Invalid employee");
 const active=form.get("active")==="true";
 const {data,error}=await salesService().from("sales_members").update({active}).eq("user_id",id).select("user_id").maybeSingle();
 if(error||!data)throw new Error("Could not update employee");
 revalidatePath("/admin/sales/users");
}
