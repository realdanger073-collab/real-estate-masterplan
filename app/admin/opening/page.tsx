import {requireSales} from "@/lib/supabase/sales-auth";
import {salesService} from "@/lib/supabase/sales-service";
import {getPublicPlan} from "@/lib/public-plan";
import {DOHA_PROJECT,parcelStatuses} from "@/lib/parcel-plan";
import {estimatesFromInventory} from "@/lib/doha-preview-estimates";
import {OpeningDesk} from "./OpeningDesk";
export const dynamic="force-dynamic";
export const metadata={title:"عوايد | فريق افتتاح الدوحة هيلز",robots:{index:false,follow:false}};
export default async function OpeningPage(){
 const {user}=await requireSales();
 const [drafts,plan]=await Promise.all([
  salesService().from("opening_desk_drafts").select("id,name,phone,notes,revision").eq("owner_id",user.id).is("submitted_at",null).order("updated_at",{ascending:true}),
  getPublicPlan(DOHA_PROJECT)
 ]);
 const plots=plan.unavailable?null:estimatesFromInventory(plan.parcels);
 const byPlot=new Map(plan.parcels.map(p=>[String(p.plot_number),p]));
 const mapItems=plots?.map(plot=>{const status=byPlot.get(String(plot.number))?.status??"not_offered";return {plot,color:parcelStatuses[status].color,status};})??[];
 return <OpeningDesk initial={drafts.data??[]} unavailable={!!drafts.error} mapItems={mapItems}/>;
}
