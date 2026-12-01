import type { CadParcel } from "./cad-review";
import type { Position } from "./parcel-plan";
import reference from "@/data/doha-municipal-reference.json";

// Schematic digitization from screenshots, not cadastral or surveyed geometry.
// Local coordinates follow the annotated overview; widths are approximate.
const rows: CadParcel[] = [];
const lerp = (a: Position,b: Position,t:number): Position => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function strip(ids:number[], a:Position,b:Position,c:Position,d:Position) {
  ids.forEach((id,i)=>{
    const u=i/ids.length,v=(i+1)/ids.length;
    const ring=[lerp(a,b,u),lerp(a,b,v),lerp(d,c,v),lerp(d,c,u)];
    const label:Position=[ring.reduce((s,p)=>s+p[0],0)/4,ring.reduce((s,p)=>s+p[1],0)/4];
    rows.push({id,plot:String(id),block:"",area:"",ring:[...ring,ring[0]],label});
  });
}
strip([9,8,7,6,5,4,3,2,1],[425,728],[694,712],[696,761],[449,775]);
strip([10,11,12,13,14,15,17,16],[422,744],[299,950],[340,970],[455,787]);
strip([18,19,20,21,22,23,24],[290,967],[195,1147],[235,1171],[330,987]);
strip([25],[195,1147],[235,1171],[298,1222],[187,1222]);
strip([26,28,30,32,34,36],[619,790],[619,975],[655,975],[655,790]);
strip([27,29,31,33,35,37],[655,790],[655,975],[696,975],[696,790]);
strip([38,41,43,45],[400,888],[492,888],[492,929],[376,929]);
strip([39,40,42,44,46],[376,929],[492,929],[492,971],[351,971]);
strip([47,49,51,53],[502,888],[606,888],[606,929],[502,929]);
strip([48,50,52,54],[502,929],[606,929],[606,971],[502,971]);
strip([65,64,63,62,61,60,59,58,57,56,55],[349,987],[697,987],[699,1035],[350,1035]);
strip([66,67,68,69,70,71],[349,987],[235,1175],[296,1217],[386,1035]);
// Affine fit to three approximate pins; fourth pin is retained for review, not forced.
const [ne,nw,sw]=reference.controlPoints;
function project([x,y]:Position):Position {
  const dx=x-694,dy=y-712;
  const u=(dx*510+dy*507)/(-269*510+507*16);
  const v=(-269*dy-16*dx)/(-269*510+507*16);
  return [ne.lng+u*(nw.lng-ne.lng)+v*(sw.lng-ne.lng),ne.lat+u*(nw.lat-ne.lat)+v*(sw.lat-ne.lat)];
}
export const municipalSketch = rows.map(p=>({...p,ring:p.ring.map(project),label:project(p.label)}));
