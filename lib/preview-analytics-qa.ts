// Explicit, isolated browser-session QA. Ordinary preview visitors never load the test container.
import { previewPixelOrigin, previewPixelPaths } from "./preview-pixel-csp";
export const previewQaContainer = "GTM-TPVF7CTZ";
export const previewQaSessionKey = "awaed-preview-tracking-qa";
export function isPreviewQaBuild(origin:string|undefined,flag:string|undefined){
  return origin===previewPixelOrigin&&flag==="1";
}
export function isPreviewQaSession(origin:string,flag:boolean,sessionValue:string|null){
  return flag&&origin===previewPixelOrigin&&sessionValue==="1";
}
export function previewQaLocation(raw:string):string|null{
  try{
    const u=new URL(raw);
    if(u.origin!==previewPixelOrigin||u.username||u.password||u.search||u.hash||!previewPixelPaths.includes(u.pathname))return null;
    return u.origin+u.pathname;
  }catch{return null;}
}
