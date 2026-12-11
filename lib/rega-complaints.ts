import {createHash,randomBytes} from "node:crypto";
export const complaintStatuses={received:"تم القيد",reviewing:"قيد المعالجة",resolved:"تمت المعالجة",closed:"مغلقة"} as const;
export type ComplaintStatus=keyof typeof complaintStatuses;
export const complaintStatusEnglish={received:"Received",reviewing:"Under review",resolved:"Resolved",closed:"Closed"} as const;
export const targetDays=7;
export function hashComplaintToken(token:string){return createHash("sha256").update(token).digest("hex")}
export function createComplaintCredentials(){const token=randomBytes(32).toString("hex");return {reference:"AWD-"+randomBytes(10).toString("hex").toUpperCase(),token,token_hash:hashComplaintToken(token)}}
export function complaintEnvironmentAllowed(site:string|undefined,db:string|undefined){return (site==="https://awaed-real-estate-preview.realdanger073.workers.dev"&&db==="https://kjajmbhuntdouhockaao.supabase.co")||(site==="https://awaedreal.sa"&&db==="https://vactyvjgpemngcjnzadr.supabase.co")}
export function validComplaintReference(v:string){return /^AWD-[A-F0-9]{20}$/.test(v)}
export function validComplaintToken(v:string){return /^[a-f0-9]{64}$/.test(v)}
export function validComplaintStatus(v:string):v is ComplaintStatus{return Object.hasOwn(complaintStatuses,v)}
