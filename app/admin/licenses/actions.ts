"use server";
import {requireAdmin,hasAdminAal2} from "@/lib/supabase/admin";
import {licenseKinds,validDate,readinessPreview} from "@/lib/rega-readiness";
import {redirect} from "next/navigation";
export async function saveLicense(form:FormData){
 if(!readinessPreview(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL))redirect("/admin");
 const {supabase,user}=await requireAdmin();
 if(!await hasAdminAal2(supabase,user.id))redirect("/admin/mfa");
 const field=(n:string)=>String(form.get(n)??"").trim();
 const kind=field("kind"),scope=field("scope"),reference=field("reference"),issued=field("issued"),expires=field("expires"),evidence=field("evidence"),checked=field("checked")==="on",id=field("id");
 if(!licenseKinds.some(k=>k===kind)||!scope||scope.length>150||reference.length>120||evidence.length>500||(issued&&!validDate(issued))||(expires&&!validDate(expires))||(issued&&expires&&expires<issued)||(checked&&(!reference||!evidence))||(id&&!/^[0-9a-f-]{36}$/i.test(id)))redirect("/admin/licenses?result=invalid");
 const row={kind,scope,reference:reference||null,issued_at:issued||null,expires_at:expires||null,evidence_note:evidence||null,document_checked:checked,updated_by:user.id};
 const q=id?supabase.from("rega_license_register").update(row).eq("id",id):supabase.from("rega_license_register").insert(row);
 const {error,data}=await q.select("id").maybeSingle();
 redirect("/admin/licenses?result="+(error||!data?"error":"saved"));
}
