import "server-only";
import {createClient} from "@supabase/supabase-js";
// Compatibility for the production dashboard binding typo. The canonical key takes precedence.
export function salesServiceKey(){
 return process.env.SUPABASE_SALES_ADMIN_KEY || (process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()==="https://vactyvjgpemngcjnzadr.supabase.co" && process.env.NEXT_PUBLIC_SITE_URL?.trim()==="https://awaedreal.sa" ? process.env.SUPABASE_SALES_ADMIN_KSY : undefined);
}
export function salesService(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=salesServiceKey();
 if(!url||!key)throw new Error("Sales account service is not configured");
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
