import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
type Count = {day:number;route:"doha"|"home"|"doha_pdf";outcome:"ok"|"error"|"other";hits:number};
type Binding = {getByName(name:string):{summary(days:number):Promise<Count[]>}};
export async function getPreviewLandingMetrics(){
 if(process.env.NEXT_PUBLIC_SITE_URL!=="https://awaed-real-estate-preview.realdanger073.workers.dev")return null;
 try{
  const {env}=getCloudflareContext();
  const stub=(env as {PREVIEW_LANDING_METRICS?:Binding}).PREVIEW_LANDING_METRICS?.getByName("landing-counts");
  return stub?await stub.summary(7):null;
 }catch{return null;}
}
