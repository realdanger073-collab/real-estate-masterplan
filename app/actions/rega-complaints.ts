"use server";
import {salesService} from "@/lib/supabase/sales-service";
import {checkComplaintRateLimit} from "@/lib/rate-limit";
import {complaintEnvironmentAllowed,createComplaintCredentials,hashComplaintToken,validComplaintReference,validComplaintToken,validComplaintStatus,type ComplaintStatus} from "@/lib/rega-complaints";
export type ComplaintResult={ok?:boolean;error?:string;reference?:string;token?:string;created?:string;due?:string;status?:ComplaintStatus;history?:{status:ComplaintStatus;at:string;summary?:string}[]};
const fail={error:"unavailable"};
const field=(f:FormData,key:string)=>String(f.get(key)??"").trim();
async function permitted(){if(!complaintEnvironmentAllowed(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL))return false;const r=await checkComplaintRateLimit().catch(()=>null);return !!r?.allowed&&r.configured}
export async function submitComplaint(_prev:ComplaintResult,form:FormData):Promise<ComplaintResult>{
 const name=field(form,"name"),phone=field(form,"phone").replace(/[() -]/g,""),message=field(form,"message"),category=field(form,"category");
 if(field(form,"website")||field(form,"consent")!=="on"||name.length<2||name.length>120||!/^\+?\d{8,15}$/.test(phone)||message.length<10||message.length>3000||!["service","advertising","privacy","ip","other"].includes(category))return {error:"invalid"};
 if(process.env.NEXT_PUBLIC_SITE_URL==="https://awaed-real-estate-preview.realdanger073.workers.dev"&&(phone!=="0000000000"||!["QA TEST","اختبار تجريبي"].includes(name)))return {error:"preview-data"};
 if(!await permitted())return fail;
 try{const {reference,token,token_hash}=createComplaintCredentials();const {data,error}=await salesService().from("rega_complaints").insert({reference,token_hash,complainant_name:name,phone,category,description:message}).select("reference,created_at,due_at,status").single();
 if(error||!data)return fail;return {ok:true,reference:data.reference,token,created:data.created_at,due:data.due_at,status:"received"};}catch{return fail}
}
export async function lookupComplaint(_prev:ComplaintResult,form:FormData):Promise<ComplaintResult>{
 const reference=field(form,"reference").toUpperCase(),token=field(form,"token").toLowerCase();
 if(!validComplaintReference(reference)||!validComplaintToken(token))return {error:"invalid"};
 if(!await permitted())return fail;
 try{const {data,error}=await salesService().from("rega_complaints").select("reference,created_at,due_at,status,history").eq("reference",reference).eq("token_hash",hashComplaintToken(token)).maybeSingle();if(error||!data||!validComplaintStatus(data.status))return {error:"not-found"};
 const history=Array.isArray(data.history)?data.history.filter((h:{status:string;at:string})=>validComplaintStatus(h.status)&&typeof h.at==="string").map((h:{status:ComplaintStatus;at:string;summary?:string})=>({status:h.status,at:h.at,summary:typeof h.summary==="string"?h.summary.slice(0,1000):undefined})):[];
 return {ok:true,reference:data.reference,created:data.created_at,due:data.due_at,status:data.status,history};}catch{return fail}
}
