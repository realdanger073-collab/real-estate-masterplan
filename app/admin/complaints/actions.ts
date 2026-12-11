"use server";
import {requireAdmin,hasAdminAal2} from "@/lib/supabase/admin";
import {validComplaintStatus,validComplaintReference} from "@/lib/rega-complaints";
import {redirect} from "next/navigation";
export async function updateComplaint(form:FormData){
 const {supabase,user}=await requireAdmin();if(!await hasAdminAal2(supabase,user.id))redirect("/admin/mfa");
 const reference=String(form.get("reference")??""),status=String(form.get("status")??""),old=String(form.get("previous")??"");
 if(!validComplaintReference(reference)||!validComplaintStatus(status)||!validComplaintStatus(old))redirect("/admin/complaints?result=invalid");
 const summary=String(form.get("summary")??"").trim();if(summary.length<5||summary.length>1000)redirect("/admin/complaints?result=invalid");
 const {data,error}=await supabase.from("rega_complaints").update({status,action_summary:summary}).eq("reference",reference).eq("status",old).select("reference").maybeSingle();
 redirect("/admin/complaints?result="+(error||!data?"error":"saved"));
}
