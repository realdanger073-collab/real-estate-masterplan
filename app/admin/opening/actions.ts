"use server";
import {requireSales} from "@/lib/supabase/sales-auth";
import {salesService} from "@/lib/supabase/sales-service";
import {revalidatePath} from "next/cache";
import {uuidPattern} from "@/lib/customer-records";
export type OpeningDraft={id:string;name:string;phone:string;notes:string;revision:number};
type Result="saved"|"submitted"|"stale"|"unavailable"|"invalid"|"error";
function valid(d:OpeningDraft){
 return !!d&&typeof d.id==="string"&&uuidPattern.test(d.id)&&typeof d.name==="string"&&d.name.length<=120&&typeof d.phone==="string"&&d.phone.length<=40&&typeof d.notes==="string"&&d.notes.length<=1000&&Number.isSafeInteger(d.revision)&&d.revision>0&&d.revision<2147483647;
}
export async function saveOpeningDraft(d:OpeningDraft):Promise<Result>{
 const {user}=await requireSales();
 if(!valid(d))return "invalid";
 const {data,error}=await salesService().rpc("save_opening_draft",{p_owner:user.id,p_id:d.id,p_name:d.name,p_phone:d.phone,p_notes:d.notes,p_revision:d.revision});
 return error?"error":data as Result;
}
export async function submitOpeningDraft(d:OpeningDraft):Promise<Result>{
 const {user}=await requireSales();
 if(!valid(d))return "invalid";
 const service=salesService();
 const saved=await service.rpc("save_opening_draft",{p_owner:user.id,p_id:d.id,p_name:d.name,p_phone:d.phone,p_notes:d.notes,p_revision:d.revision});
 if(saved.error)return "error";
 if(saved.data==="submitted")return "submitted";
 if(saved.data!=="saved")return saved.data as Result;
 const {data,error}=await service.rpc("submit_opening_draft",{p_owner:user.id,p_id:d.id,p_revision:d.revision});
 if(error)return "error";
 if(data==="submitted"){revalidatePath("/admin/clients");revalidatePath("/admin");}
 return data as Result;
}
