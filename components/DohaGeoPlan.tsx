 "use client";
import "maplibre-gl/dist/maplibre-gl.css";
import {useEffect,useRef,useState} from "react";
import type {Map as MapInstance, GeoJSONSource} from "maplibre-gl";
import type {DohaPlot} from "@/lib/doha-residential";
import { PlanMapControls, SatelliteCredit, showSatellite, addPlotNumberImages, plotNumberLayout, engineeringBasemap, engineeringPaper, styleEngineeringBasemap, type SatelliteImage } from "./PlanMapControls";
import { dohaMapImagery as imagery } from "@/lib/doha-grid-preview";
import cad from "@/data/doha-cad-geometry.json";
import labels from "@/data/doha-cad-labels.json";
import { gisPlots, gisFacilities, styleForFacility } from "@/lib/doha-gis";
type Item={plot:DohaPlot;color:string;enabled:boolean;picked:boolean};
const corners=imagery.plan.coordinates;
const satelliteImage: SatelliteImage = {
  ...imagery.satellite, coordinates: imagery.satellite.coordinates as SatelliteImage["coordinates"],
};
function roadLabelLine(r:{point:number[];width:number;angle:number}):[number,number][]{
 const a=r.angle*Math.PI/180, dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
 const hits:number[]=[];
 for(const f of cad.features.filter(f=>f.layer==="Sidewalks")) for(let i=1;i<f.points.length;i++){
 const p=f.points[i-1],q=f.points[i],sx=q[0]-p[0],sy=q[1]-p[1],len=Math.hypot(sx,sy);
 if(len<1||Math.abs((sx*dx+sy*dy)/len)<0.95)continue;
 const det=nx*sy-ny*sx;if(Math.abs(det)<1e-6)continue;
 const px=p[0]-r.point[0],py=p[1]-r.point[1],t=(px*sy-py*sx)/det,u=(px*ny-py*nx)/det;
 if(u>=0&&u<=1&&Math.abs(t)<r.width*3.24*1.3)hits.push(t);
 }
 const target=r.width*3.24;let shift=0,best=Infinity;
 for(const l of hits)for(const h of hits){const span=h-l;if(span<target*.55||span>target*1.25)continue;const mid=(l+h)/2,score=Math.abs(span-target)+Math.abs(mid)*.7;if(score<best){best=score;shift=mid;}}
 const x=r.point[0]+nx*shift,y=r.point[1]+ny*shift;
 return [-1,1].map(k=>position([x+k*dx*110,y+k*dy*110]));
}
function position(p:number[]):[number,number]{
 const u=p[0]/1600,v=p[1]/1558;
 return [0,1].map(i=>(1-v)*((1-u)*corners[0][i]+u*corners[1][i])+v*((1-u)*corners[3][i]+u*corners[2][i])) as [number,number];
}
function data(items:Item[]):GeoJSON.FeatureCollection{
 return {type:"FeatureCollection",features:items.flatMap(({plot,color,enabled,picked}):GeoJSON.Feature[]=>{
 const exact=gisPlots.get(plot.number); if(!exact) return [];
 const properties={number:plot.number,area:plot.area,color,opacity:enabled?1:.18,enabled,picked};
 return [{type:"Feature",properties,geometry:exact.geometry},{type:"Feature",properties,geometry:{type:"Point",coordinates:exact.properties.label}}];
 })};
}
export function DohaGeoPlan({ items, onSelect, ar, fullscreen, toggleFullscreen, onUnavailable, presentation = false }: {
 items: Item[]; onSelect: (n: number) => void; ar: boolean; fullscreen: boolean;
 toggleFullscreen: () => void; onUnavailable: () => void; presentation?: boolean;
}){
 const host=useRef<HTMLDivElement>(null),map=useRef<MapInstance|null>(null),latest=useRef({items,onSelect,onUnavailable});
 latest.current={items,onSelect,onUnavailable};
 const [ready,setReady]=useState(false);
 const [drawn,setDrawn]=useState(false);
 const [satellite,setSatellite]=useState(false);
 useEffect(()=>{
 let disposed=false;
 const controller = new AbortController();
 const style = fetch(engineeringBasemap, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(4500)]) })
   .then(response => { if (!response.ok) throw new Error("Base map unavailable"); return response.json(); })
   .catch(() => engineeringPaper());
 Promise.all([import("maplibre-gl"), style]).then(async ([{Map,NavigationControl,setRTLTextPlugin,getRTLTextPluginStatus}, baseStyle])=>{
 if(ar && getRTLTextPluginStatus()==="unavailable") void setRTLTextPlugin("/vendor/mapbox-gl-rtl-text.js",true).catch(()=>{}); if(disposed||!host.current)return;
 const m=new Map({container:host.current,style:baseStyle,bounds:[[corners[3][0],corners[3][1]],[corners[1][0],corners[1][1]]],fitBoundsOptions:{padding:{top:64,bottom:24,left:20,right:40},maxZoom:18},pitchWithRotate:false,dragRotate:false,cooperativeGestures:false,renderWorldCopies:false,locale:ar?{"NavigationControl.ZoomIn":"تكبير","NavigationControl.ZoomOut":"تصغير","Map.Title":"المخطط الهندسي"}:{"Map.Title":"Engineering plan"}});
 map.current=m;m.touchZoomRotate.disableRotation();if(!presentation)m.addControl(new NavigationControl({showCompass:false}),"top-right");
 m.on("load",()=>{ styleEngineeringBasemap(m);
 m.addSource("cad",{type:"geojson",data:{type:"FeatureCollection",features:cad.features.filter(f=>!["GRD","Garden","Mosques","Services"].includes(f.layer)&&f.points.every(p=>p[0]>=0&&p[0]<=1600&&p[1]>=0&&p[1]<=1558)).map((f):GeoJSON.Feature=>({type:"Feature",properties:{layer:f.layer},geometry:{type:"LineString",coordinates:f.points.map(position)}}))}}); m.addSource("cad-facilities",{type:"geojson",data:{type:"FeatureCollection",features:gisFacilities.map((f):GeoJSON.Feature=>{const style=styleForFacility(f);return {type:"Feature",properties:{layer:style.layer,label:ar?style.ar:style.en,color:style.color},geometry:f.geometry}})}}); m.addLayer({id:"cad-road-casing",type:"line",source:"cad",filter:["==",["get","layer"],"Sidewalks"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#BAA47B","line-width":["interpolate",["linear"],["zoom"],15,3,19,6]}}); m.addLayer({id:"cad-road-bed",type:"line",source:"cad",filter:["==",["get","layer"],"Sidewalks"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#FFFDF7","line-width":["interpolate",["linear"],["zoom"],15,1.8,19,4]}}); m.addLayer({id:"cad-facility-fill",type:"fill",source:"cad-facilities",paint:{"fill-color":["get","color"],"fill-opacity":1}}); for(const [name,draw] of Object.entries({Garden:"M16 3 L6 17 H11 L4 25 H14 V30 H18 V25 H28 L21 17 H26 Z",Mosques:"M5 29 V17 H9 V12 H12 V17 H14 V13 Q16 6 21 13 V17 H24 V5 H27 V29 Z M17 29 V22 H21 V29 Z",Kindergarten:"M4 5 H28 V29 H4 Z M9 10 H13 V14 H9 Z M19 10 H23 V14 H19 Z M9 19 H13 V23 H9 Z M19 19 H23 V23 H19 Z",Commercial:"M3 9 H29 L26 3 H6 Z M5 12 H27 V29 H5 Z M10 17 H22 V29 H10 Z"})){const canvas=document.createElement("canvas");canvas.width=64;canvas.height=64;const ctx=canvas.getContext("2d");if(ctx){ctx.scale(2,2);ctx.fillStyle="#FFFFFF";ctx.fill(new Path2D(draw),"evenodd");m.addImage("facility-"+name,ctx.getImageData(0,0,64,64),{pixelRatio:2});}} m.addLayer({id:"gis-facility-outline",type:"line",source:"cad-facilities",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":["match",["get","layer"],"Garden","#54896A","Mosques","#A66D86","#658C9D"],"line-width":["interpolate",["linear"],["zoom"],15,0.8,19,1.5]}}); m.addLayer({id:"cad-facility-label",type:"symbol",source:"cad-facilities",minzoom:14,layout:{"icon-image":["concat","facility-",["get","layer"]],"icon-size":["interpolate",["linear"],["zoom"],14,0.55,17,0.75,19,0.9],"text-anchor":"top","text-offset":[0,1.2],"text-field":["step",["zoom"],"",16.5,["get","label"]],"text-font":["Noto Sans Bold"],"text-size":["interpolate",["linear"],["zoom"],16,9,19,14],"text-allow-overlap":false,"icon-allow-overlap":true,"text-optional":true},paint:{"text-color":"#FFFFFF","text-halo-color":"#53675D","text-halo-width":0.6}}); m.addLayer({id:"cad-details",type:"line",source:"cad",filter:["!",["in",["get","layer"],["literal",["parking lane","Marking","Sidewalks"]]]],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":["match",["get","layer"],"Garden","#54896A","Mosques","#A66D86","Services","#658C9D","Sidewalks","#B49B62","parking lane","#D6CBB4","Marking","#FFFFFF","new lane","#B49B62","#B49B62"],"line-width":["interpolate",["linear"],["zoom"],15,0.8,19,1.5]}}); m.addLayer({id:"cad-parking-detail",type:"line",source:"cad",minzoom:19,filter:["in",["get","layer"],["literal",["parking lane","Marking"]]],paint:{"line-color":"#D6CBB4","line-width":0.7}}); m.addSource("doha", {type:"geojson",data:data(latest.current.items)});
 m.addLayer({id:"doha-fill",type:"fill",source:"doha",filter:["==",["geometry-type"],"Polygon"],paint:{"fill-color":["get","color"],"fill-opacity":["get","opacity"]}});
 m.addLayer({id:"doha-line",type:"line",source:"doha",layout:{"line-join":"round","line-cap":"round"},filter:["==",["geometry-type"],"Polygon"],paint:{"line-color":["case",["get","picked"],"#042A46","#A68B48"],"line-opacity":["case",["get","enabled"],1,0.35],"line-width":["interpolate",["linear"],["zoom"],15,["case",["get","picked"],2.8,0.9],18,["case",["get","picked"],2.8,1.3],20,["case",["get","picked"],3.2,1.8]]}});
  addPlotNumberImages(m, Array.from(gisPlots.keys()));
  m.addLayer({id:"doha-area",type:"symbol",source:"doha",minzoom:18.5,filter:["all",["==",["geometry-type"],"Point"],["==",["get","enabled"],true]],layout:{"text-field":["concat",["to-string",["get","area"]],ar?" م²":" m²"],"text-font":["Noto Sans Bold"],"text-size":10,"text-anchor":"top","text-offset":[0,1.1],"text-padding":1},paint:{"text-color":"#000000","text-halo-color":"#FFFDF7","text-halo-width":1}});
 m.addSource("cad-annotations",{type:"geojson",data:{type:"FeatureCollection",features:[...labels.roads.map((r):GeoJSON.Feature=>({type:"Feature",properties:{kind:"road",angle:r.angle,label:ar?(r.width===6?"ممر عرض 6 متر":"شارع عرض "+r.width+" متر"):(r.width===6?"Path ":"Road ")+r.width+" m"},geometry:{type:"LineString",coordinates:roadLabelLine(r)}})),...labels.dimensions.map((d):GeoJSON.Feature=>({type:"Feature",properties:{kind:"dimension",angle:d.angle,label:d.length.toFixed(2)},geometry:{type:"Point",coordinates:position(d.point)}}))]}});
 m.addLayer({id:"cad-road-labels",type:"symbol",source:"cad-annotations",filter:["==",["get","kind"],"road"],minzoom:15.5,layout:{"text-field":["get","label"],"text-font":["Noto Sans Bold"],"symbol-placement":"line-center","text-size":["interpolate",["linear"],["zoom"],16,9,18,12,20,16],"text-keep-upright":true,"text-rotation-alignment":"map","text-padding":3},paint:{"text-color":"#59451F","text-halo-color":"#FFFDF7","text-halo-width":1.2}});
 m.addLayer({id:"cad-dimensions",type:"symbol",source:"cad-annotations",filter:["==",["get","kind"],"dimension"],minzoom:16.8,layout:{"text-field":["get","label"],"text-font":["Noto Sans Regular"],"text-size":["interpolate",["linear"],["zoom"],16.8,6,18.5,7,21,9],"text-padding":1,"text-rotate":["get","angle"],"text-rotation-alignment":"map"},paint:{"text-color":"#453D2E","text-halo-color":"#FFFDF7","text-halo-width":0.55,"text-halo-blur":0.25}});
 m.addLayer({id:"doha-label",type:"symbol",source:"doha",filter:["all",["==",["geometry-type"],"Point"],["==",["get","enabled"],true]],layout:{...plotNumberLayout,"icon-allow-overlap":true,"icon-ignore-placement":true,"icon-size":["interpolate",["linear"],["zoom"],13,.58,16,.68,17,.8,18,1,20,1.25,22,1.4]}});
   m.on("idle",()=>{if(host.current)host.current.dataset.plotNumbersRendered=String(new Set(m.queryRenderedFeatures({layers:["doha-label"]}).map(f=>f.properties.number)).size); if(!disposed&&m.isSourceLoaded("doha"))setDrawn(true);});
   m.on("click","doha-fill",e=>{const p=e.features?.[0]?.properties;if(p?.enabled)latest.current.onSelect(Number(p.number));});
 m.on("mousemove","doha-fill",e=>{m.getCanvas().style.cursor=e.features?.[0]?.properties?.enabled?"pointer":"";});m.on("mouseleave","doha-fill",()=>{m.getCanvas().style.cursor="";});
 setReady(true);
 });
 }).catch(()=>{if(!disposed)latest.current.onUnavailable();});
 return()=>{disposed=true;controller.abort();map.current?.remove();map.current=null;};
 },[ar,presentation]);
 useEffect(()=>{(map.current?.getSource("doha") as GeoJSONSource|undefined)?.setData(data(items));},[items]);
 useEffect(() => {
   const current = map.current;
   if (!current || !ready) return;
   showSatellite(current, satelliteImage, satellite, "cad-road-casing");
   current.setPaintProperty("doha-fill", "fill-opacity", ["*", ["get", "opacity"], satellite ? .52 : .92]);
 }, [ready, satellite]);

 return <div className="awaed-plan-frame relative isolate overflow-hidden bg-[#F7F3E9]" data-plan-mode={satellite ? "satellite" : "engineering"} data-map-ready={drawn} aria-busy={!drawn}>
   <div ref={host} role="region" aria-label={ar ? "خريطة القطع الجغرافية" : "Geographic plot map"} dir="ltr"
     className={presentation ? "aspect-square w-full" : fullscreen ? "h-[calc(100dvh-3rem)] w-full" : "h-[calc(100dvh-5rem)] min-h-96 w-full"} />
   {!drawn && <div role="status" className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-[#F7F3E9] text-sm font-semibold text-[#042A46]"><span>{ar ? "جارٍ تحميل المخطط..." : "Loading masterplan..."}</span></div>}
   {!presentation && <PlanMapControls arabic={ar} satellite={satellite} toggleSatellite={() => setSatellite(value => !value)} ready={ready}
     fullscreen={fullscreen} toggleFullscreen={toggleFullscreen} />}
   {satellite && <SatelliteCredit image={satelliteImage} />}
 </div>;
}
