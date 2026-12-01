import "server-only";
import {createClient} from "@supabase/supabase-js";
export function salesService(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.SUPABASE_SALES_ADMIN_KEY;
 if(!url||!key)throw new Error("Sales account service is not configured");
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
