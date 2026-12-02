 "use client";
import "maplibre-gl/dist/maplibre-gl.css";
import {useEffect,useRef,useState} from "react";
import type {Map as MapInstance, GeoJSONSource} from "maplibre-gl";
import type {DohaPlot} from "@/lib/doha-residential";
import imagery from "@/data/doha-map-imagery.json";
type Item={plot:DohaPlot;color:string;enabled:boolean;picked:boolean};
const corners=imagery.plan.coordinates;
function position(p:number[]):[number,number]{
 const u=p[0]/1600,v=p[1]/1558;
 return [0,1].map(i=>(1-v)*((1-u)*corners[0][i]+u*corners[1][i])+v*((1-u)*corners[3][i]+u*corners[2][i])) as [number,number];
}
function data(items:Item[]):GeoJSON.FeatureCollection{
 return {type:"FeatureCollection",features:items.flatMap(({plot,color,enabled,picked}):GeoJSON.Feature[]=>{
 const ring=plot.ring.map(position);ring.push(ring[0]);
 const properties={number:plot.number,color:picked?"#F7CE1C":color,opacity:enabled?.78:.12,enabled};
 return [{type:"Feature",properties,geometry:{type:"Polygon",coordinates:[ring]}},{type:"Feature",properties,geometry:{type:"Point",coordinates:position(plot.label)}}];
 })};
}
export function DohaGeoPlan({items,onSelect,ar}:{items:Item[];onSelect:(n:number)=>void;ar:boolean}){
 const host=useRef<HTMLDivElement>(null),map=useRef<MapInstance|null>(null),latest=useRef({items,onSelect});
 latest.current={items,onSelect};
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
 let disposed=false;
 import("maplibre-gl").then(({Map,NavigationControl})=>{
 if(disposed||!host.current)return;
 const m=new Map({container:host.current,style:"https://tiles.openfreemap.org/styles/liberty",bounds:[[corners[3][0],corners[3][1]],[corners[1][0],corners[1][1]]],fitBoundsOptions:{padding:20},dragRotate:false,cooperativeGestures:true});
 map.current=m;m.touchZoomRotate.disableRotation();m.addControl(new NavigationControl({showCompass:false}));
 m.on("load",()=>{
 m.addSource("doha", {type:"geojson",data:data(latest.current.items)});
 m.addLayer({id:"doha-fill",type:"fill",source:"doha",filter:["==",["geometry-type"],"Polygon"],paint:{"fill-color":["get","color"],"fill-opacity":["get","opacity"]}});
 m.addLayer({id:"doha-line",type:"line",source:"doha",filter:["==",["geometry-type"],"Polygon"],paint:{"line-color":"#042A46","line-width":1.4}});
 m.addLayer({id:"doha-label",type:"symbol",source:"doha",filter:["all",["==",["geometry-type"],"Point"],["==",["get","enabled"],true]],layout:{"text-field":["to-string",["get","number"]],"text-font":["Noto Sans Regular"],"text-size":12,"text-allow-overlap":true},paint:{"text-color":"#042A46","text-halo-color":"#fff","text-halo-width":1.5}});
 m.on("click","doha-fill",e=>{const p=e.features?.[0]?.properties;if(p?.enabled)latest.current.onSelect(Number(p.number));});
 m.on("mouseenter","doha-fill",()=>{m.getCanvas().style.cursor="pointer";});m.on("mouseleave","doha-fill",()=>{m.getCanvas().style.cursor="";});
 });
 m.on("error",()=>{if(!m.isStyleLoaded())setFailed(true);});
 }).catch(()=>{if(!disposed)setFailed(true);});
 return()=>{disposed=true;map.current?.remove();map.current=null;};
 },[]);
 useEffect(()=>{(map.current?.getSource("doha") as GeoJSONSource|undefined)?.setData(data(items));},[items]);
 return <div><div ref={host} aria-label={ar?"خريطة القطع الجغرافية":"Geographic plot map"} className="h-[65dvh] min-h-80 w-full overflow-hidden rounded-xl border"/>{failed&&<p role="alert">{ar?"تعذر تحميل بعض موارد الخريطة. استخدم المخطط المرسوم.":"Map resources unavailable. Use the schematic plan."}</p>}</div>;
}
